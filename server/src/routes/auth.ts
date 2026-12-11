import { Router } from 'express';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { createOtpRateLimiters } from '../middleware/otp-rate-limit.js';
import { ResilientRedisRateLimitStore } from '../middleware/rate-limit-store.js';
import { requireTrustedOrigin } from '../middleware/require-origin.js';
import { requireAuth } from '../middleware/require-auth.js';
import {
  createOtpChallenge,
  invalidateOtpChallenge,
  verifyOtpAndGetOrCreateUser,
  verifyOtpAndGetExistingUser,
} from '../services/otp-challenge.js';
import { sendOtpEmail } from '../services/email.js';
import {
  createSession,
  revokeSession,
  listUserSessions,
  revokeUserSession,
  revokeOtherUserSessions,
  SESSION_COOKIE_NAME,
  AccountUnavailableError,
} from '../services/session.js';
import {
  completeUserOnboarding,
  getUserConnectionsSummary,
  updateUserProfile,
  UserProfileError,
} from '../services/user-profile.js';
import {
  startOAuthLogin,
  completeOAuthLogin,
  OAuthError,
} from '../services/oauth-login.js';

type OtpEmailSender = (email: string, code: string) => Promise<void>;

export function createAuthRouter(sendEmail: OtpEmailSender = sendOtpEmail) {
  const authRouter = Router();
  const { otpRequestRateLimit, otpEmailRateLimit, otpVerifyRateLimit } = createOtpRateLimiters();
  const oauthRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    store: new ResilientRedisRateLimitStore('oauth'),
    message: {
      error: { message: 'Too many authentication attempts. Please wait and try again.' },
    },
  });
  const sessionCookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };

  const requestOtpSchema = z.object({
    email: z.string().trim().email().max(254),
  });

  const verifyOtpSchema = z.object({
    challengeId: z.string().min(1).max(128),
    email: z.string().trim().email().max(254),
    code: z.string().regex(/^\d{6}$/),
  });

  const oauthStartSchema = z.object({
    provider: z.enum(['github', 'google']),
    host: z.enum(['app', 'admin']).default('app'),
  });

  authRouter.post('/oauth/start', requireTrustedOrigin, oauthRateLimit, async (req, res) => {
    const parsed = oauthStartSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: { message: 'Invalid OAuth provider.' } });
      return;
    }

    try {
      const origin =
        req.headers.origin ||
        (parsed.data.host === 'admin' ? env.ADMIN_ORIGIN : env.FRONTEND_ORIGIN) ||
        'http://localhost:3001';
      const result = await startOAuthLogin(parsed.data.provider, parsed.data.host, origin);
      res.status(200).json(result);
    } catch (error: unknown) {
      if (error instanceof OAuthError) {
        res.status(error.status).json({ error: { message: error.message, code: error.code } });
        return;
      }
      logger.error({ err: error }, 'Failed to start OAuth login');
      res.status(500).json({ error: { message: 'Unable to start sign-in. Please try again.' } });
    }
  });

  const oauthCallbackSchema = z.object({
    provider: z.enum(['github', 'google']),
    code: z.string().min(1).max(512),
    state: z.string().min(1).max(512),
  });

  authRouter.post('/oauth/callback', requireTrustedOrigin, oauthRateLimit, async (req, res) => {
    const parsed = oauthCallbackSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: { message: 'Invalid OAuth callback parameters.' } });
      return;
    }

    try {
      const origin = req.headers.origin || env.FRONTEND_ORIGIN || 'http://localhost:3001';
      const result = await completeOAuthLogin({
        provider: parsed.data.provider,
        code: parsed.data.code,
        state: parsed.data.state,
        callbackBaseUrl: origin,
      });

      res.cookie(SESSION_COOKIE_NAME, result.session.token, {
        ...sessionCookieOptions,
        expires: result.session.expiresAt,
      });

      res.status(200).json({
        message: 'Sign in successful.',
        user: result.user,
        targetHost: result.targetHost,
      });
    } catch (error: unknown) {
      if (error instanceof OAuthError) {
        res.status(error.status).json({ error: { message: error.message, code: error.code } });
        return;
      }
      if (error instanceof AccountUnavailableError) {
        res.status(403).json({
          error: { message: 'This account cannot sign in. Contact platform support.' },
        });
        return;
      }
      logger.error({ err: error }, 'OAuth callback failed');
      res.status(500).json({ error: { message: 'Unable to complete sign-in. Please try again.' } });
    }
  });

  authRouter.post(
    '/request-otp',
    requireTrustedOrigin,
    otpRequestRateLimit,
    otpEmailRateLimit,
    async (req, res) => {
      const result = requestOtpSchema.safeParse(req.body);

      if (!result.success) {
        res.status(400).json({
          error: { message: 'Please provide a valid email address.' },
        });
        return;
      }

      let challengeId: string | undefined;

      try {
        const { challenge, code } = await createOtpChallenge(result.data.email);
        challengeId = challenge.id;

        await sendEmail(challenge.email, code);

        res.status(200).json({
          challengeId: challenge.id,
          message: 'If the address can receive a sign-in code, an email will be sent shortly.',
        });
      } catch (error: unknown) {
        if (challengeId) {
          try {
            await invalidateOtpChallenge(challengeId);
          } catch (invalidationError: unknown) {
            logger.error(
              { err: invalidationError },
              'Failed to invalidate OTP challenge after request failure',
            );
          }
        }

        logger.error('OTP request failed');

        res.status(500).json({
          error: {
            message: 'Unable to process your request right now. Please try again later.',
          },
        });
      }
    },
  );

  authRouter.post('/verify-otp', requireTrustedOrigin, otpVerifyRateLimit, async (req, res) => {
    const result = verifyOtpSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        error: {
          message: 'Please provide a valid challenge, email, and six-digit code.',
        },
      });
      return;
    }

    try {
      const user = await verifyOtpAndGetOrCreateUser(
        result.data.challengeId,
        result.data.email,
        result.data.code,
      );

      if (!user) {
        res.status(400).json({
          error: {
            message: 'The code is invalid or expired. Please request a new code.',
          },
        });
        return;
      }

      const session = await createSession(user.id);

      res.cookie(SESSION_COOKIE_NAME, session.token, {
        ...sessionCookieOptions,
        expires: session.expiresAt,
      });

      res.status(200).json({
        message: 'Email verification successful.',
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          onboardingCompletedAt: user.onboardingCompletedAt,
          platformRole: user.platformRole,
        },
      });
    } catch (error: unknown) {
      if (error instanceof AccountUnavailableError) {
        res.status(403).json({
          error: {
            message: 'This account cannot sign in. Contact platform support.',
          },
        });
        return;
      }
      logger.error('OTP verification failed');

      res.status(500).json({
        error: {
          message: 'Unable to process your request right now. Please try again later.',
        },
      });
    }
  });

  authRouter.post(
    '/admin/verify-otp',
    requireTrustedOrigin,
    otpVerifyRateLimit,
    async (req, res) => {
      const result = verifyOtpSchema.safeParse(req.body);

      if (!result.success) {
        res.status(400).json({
          error: {
            message: 'Please provide a valid challenge, email, and six-digit code.',
          },
        });
        return;
      }

      try {
        const verification = await verifyOtpAndGetExistingUser(
          result.data.challengeId,
          result.data.email,
          result.data.code,
        );

        if (verification.status === 'INVALID_OTP') {
          res.status(400).json({
            error: {
              message: 'The code is invalid or expired. Please request a new code.',
            },
          });
          return;
        }

        if (verification.status === 'UNAUTHORIZED') {
          res.status(403).json({
            error: {
              message: 'This account is not authorized for administrator access.',
            },
          });
          return;
        }

        const user = verification.user;

        const session = await createSession(user.id);

        res.cookie(SESSION_COOKIE_NAME, session.token, {
          ...sessionCookieOptions,
          expires: session.expiresAt,
        });

        res.status(200).json({
          message: 'Administrator verification successful.',
          user: {
            id: user.id,
            username: user.username,
            name: user.name,
            email: user.email,
            platformRole: user.platformRole,
            onboardingCompletedAt: user.onboardingCompletedAt,
          },
        });
      } catch (error: unknown) {
        if (error instanceof AccountUnavailableError) {
          res.status(403).json({
            error: {
              message: 'This account cannot sign in. Contact platform support.',
            },
          });
          return;
        }
        logger.error({ err: error }, 'Administrator OTP verification failed');

        res.status(500).json({
          error: {
            message: 'Unable to process your request right now. Please try again later.',
          },
        });
      }
    },
  );

  authRouter.get('/me', requireAuth, async (_req, res) => {
    const user = res.locals.authenticatedUser;

    try {
      const connections = await getUserConnectionsSummary(user.id);

      res.status(200).json({
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          platformRole: user.platformRole,
          onboardingCompletedAt: user.onboardingCompletedAt,
          githubConnected: Boolean(connections?.githubConnection),
          githubUsername: connections?.githubConnection?.githubLogin ?? null,
          googleConnected: Boolean(connections?.googleConnection),
          googleEmail: connections?.googleConnection?.googleEmail ?? null,
        },
      });
    } catch {
      res.status(200).json({
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          platformRole: user.platformRole,
          onboardingCompletedAt: user.onboardingCompletedAt,
        },
      });
    }
  });

  const updateProfileSchema = z.object({
    name: z.string().trim().min(1).max(100).optional(),
    username: z.string().trim().min(2).max(39).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  });

  authRouter.patch('/profile', requireTrustedOrigin, requireAuth, async (req, res) => {
    const result = updateProfileSchema.safeParse(req.body);

    if (!result.success || (!result.data.name && !result.data.username)) {
      res.status(400).json({
        error: {
          message: 'Please provide a valid name (1-100 characters) or username (2-39 alphanumeric characters).',
        },
      });
      return;
    }

    const authenticatedUser = res.locals.authenticatedUser;

    try {
      const updatedUser = await updateUserProfile(
        authenticatedUser.id,
        authenticatedUser.username,
        result.data,
      );

      res.status(200).json({
        message: 'Profile updated successfully.',
        user: updatedUser,
      });
    } catch (error: unknown) {
      if (error instanceof UserProfileError) {
        res.status(error.status).json({
          error: { message: error.message },
        });
        return;
      }

      logger.error({ err: error }, 'Profile update failed');

      res.status(500).json({
        error: {
          message: 'Unable to update profile right now. Please try again later.',
        },
      });
    }
  });

  authRouter.patch('/onboarding', requireTrustedOrigin, requireAuth, async (req, res) => {
    const onboardingSchema = z.object({
      name: z.string().trim().min(1).max(100),
    });

    const result = onboardingSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        error: {
          message: 'Please provide a name between 1 and 100 characters.',
        },
      });
      return;
    }

    const authenticatedUser = res.locals.authenticatedUser;

    try {
      const user = await completeUserOnboarding(authenticatedUser.id, result.data.name);

      if (!user) {
        logger.error('User not found after onboarding update');

        res.status(500).json({
          error: {
            message: 'Unable to complete onboarding right now.',
          },
        });
        return;
      }

      res.status(200).json({
        message: 'Onboarding completed successfully.',
        user,
      });
    } catch (error: unknown) {
      if (error instanceof UserProfileError) {
        res.status(error.status).json({
          error: { message: error.message },
        });
        return;
      }

      logger.error({ err: error }, 'Onboarding completion failed');

      res.status(500).json({
        error: {
          message: 'Unable to complete onboarding right now.',
        },
      });
    }
  });

  authRouter.post('/logout', requireTrustedOrigin, async (req, res) => {
    try {
      const cookieHeader = req.headers.cookie;
      let token: string | undefined;

      if (cookieHeader) {
        for (const part of cookieHeader.split(';')) {
          const separator = part.indexOf('=');

          if (separator < 0) {
            continue;
          }

          const name = part.slice(0, separator).trim();

          if (name !== SESSION_COOKIE_NAME) {
            continue;
          }

          try {
            token = decodeURIComponent(part.slice(separator + 1).trim());
          } catch {
            token = undefined;
          }

          break;
        }
      }

      if (token) {
        await revokeSession(token);
      }

      res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);

      res.status(200).json({
        message: 'Logged out successfully.',
      });
    } catch (error: unknown) {
      logger.error('Logout failed');

      res.status(500).json({
        error: {
          message: 'Unable to log out right now.',
        },
      });
    }
  });

  authRouter.get('/sessions', requireAuth, async (_req, res) => {
    try {
      const userId = res.locals.authenticatedUser.id;
      const currentSessionId = res.locals.authenticatedSessionId;
      const sessions = await listUserSessions(userId, currentSessionId);
      res.status(200).json({ sessions });
    } catch {
      res.status(500).json({ error: { message: 'Failed to retrieve active sessions.' } });
    }
  });

  authRouter.delete('/sessions/:sessionId', requireTrustedOrigin, requireAuth, async (req, res) => {
    try {
      const userId = res.locals.authenticatedUser.id;
      const { sessionId } = req.params;

      if (!sessionId || typeof sessionId !== 'string') {
        res.status(400).json({ error: { message: 'A valid session ID is required.' } });
        return;
      }

      const revoked = await revokeUserSession(userId, sessionId);
      if (!revoked) {
        res.status(404).json({ error: { message: 'Session not found or already revoked.' } });
        return;
      }

      if (sessionId === res.locals.authenticatedSessionId) {
        res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
      }

      res.status(200).json({ message: 'Session revoked successfully.' });
    } catch {
      res.status(500).json({ error: { message: 'Failed to revoke session.' } });
    }
  });

  authRouter.delete('/sessions', requireTrustedOrigin, requireAuth, async (_req, res) => {
    try {
      const userId = res.locals.authenticatedUser.id;
      const currentSessionId = res.locals.authenticatedSessionId;

      if (!currentSessionId) {
        res.status(400).json({ error: { message: 'Active session required.' } });
        return;
      }

      const count = await revokeOtherUserSessions(userId, currentSessionId);
      res.status(200).json({
        message: `Revoked ${count} other active session(s).`,
        count,
      });
    } catch {
      res.status(500).json({ error: { message: 'Failed to revoke other sessions.' } });
    }
  });

  return authRouter;
}

export const authRouter = createAuthRouter();
