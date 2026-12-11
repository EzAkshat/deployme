import { createHash, randomBytes, randomInt } from 'node:crypto';
import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { createSession, AccountUnavailableError } from './session.js';
import { normalizeEmail } from './otp.js';
import { encryptGitHubToken } from './github-token-encryption.js';
import { Prisma } from '../generated/prisma/client.js';

export type OAuthProvider = 'github' | 'google';
export type TargetHost = 'app' | 'admin';

export class OAuthError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string = 'OAUTH_ERROR',
  ) {
    super(message);
    this.name = 'OAuthError';
  }
}

const OAUTH_CHALLENGE_TTL_MS = 10 * 60 * 1000;

function hashState(state: string): string {
  return createHash('sha256').update(state).digest('hex');
}

export function getProviderClientId(provider: OAuthProvider): string | undefined {
  if (provider === 'github') {
    return env.AUTH_GITHUB_ID || env.GITHUB_APP_CLIENT_ID;
  }
  return env.AUTH_GOOGLE_ID || env.GOOGLE_CLIENT_ID;
}

export function getProviderClientSecret(provider: OAuthProvider): string | undefined {
  if (provider === 'github') {
    return env.AUTH_GITHUB_SECRET || env.GITHUB_APP_CLIENT_SECRET;
  }
  return env.AUTH_GOOGLE_SECRET || env.GOOGLE_CLIENT_SECRET;
}

export async function startOAuthLogin(
  provider: OAuthProvider,
  targetHost: TargetHost = 'app',
  callbackBaseUrl: string,
): Promise<{ authorizationUrl: string; state: string; expiresAt: Date }> {
  const clientId = getProviderClientId(provider);

  if (!clientId) {
    const providerName = provider === 'github' ? 'GitHub' : 'Google';
    throw new OAuthError(
      503,
      `${providerName} sign-in is not configured on this server.`,
      'PROVIDER_NOT_CONFIGURED',
    );
  }

  const state = randomBytes(32).toString('base64url');
  const stateHash = hashState(state);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OAUTH_CHALLENGE_TTL_MS);

  await prisma.oAuthLoginChallenge.create({
    data: {
      provider,
      stateHash,
      targetHost,
      expiresAt,
    },
  });

  const callbackUrl = `${callbackBaseUrl.replace(/\/$/, '')}/integrations/oauth/callback?provider=${provider}`;

  let authorizationUrl: URL;

  if (provider === 'github') {
    authorizationUrl = new URL('https://github.com/login/oauth/authorize');
    authorizationUrl.searchParams.set('client_id', clientId);
    authorizationUrl.searchParams.set('redirect_uri', callbackUrl);
    authorizationUrl.searchParams.set('state', state);
    authorizationUrl.searchParams.set('scope', 'read:user user:email');
  } else {
    authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authorizationUrl.searchParams.set('client_id', clientId);
    authorizationUrl.searchParams.set('redirect_uri', callbackUrl);
    authorizationUrl.searchParams.set('response_type', 'code');
    authorizationUrl.searchParams.set('state', state);
    authorizationUrl.searchParams.set('scope', 'openid profile email');
    authorizationUrl.searchParams.set('access_type', 'offline');
    authorizationUrl.searchParams.set('prompt', 'select_account');
  }

  return {
    authorizationUrl: authorizationUrl.toString(),
    state,
    expiresAt,
  };
}

async function generateCleanUsername(suggested: string, tx: Prisma.TransactionClient): Promise<string> {
  const base = suggested
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .slice(0, 24) || 'user';

  const existing = await tx.user.findUnique({
    where: { username: base },
    select: { id: true },
  });

  if (!existing) {
    return base;
  }

  for (let i = 0; i < 5; i++) {
    const candidate = `${base}_${randomInt(1000, 99999)}`;
    const collision = await tx.user.findUnique({
      where: { username: candidate },
      select: { id: true },
    });
    if (!collision) {
      return candidate;
    }
  }

  return `${base}_${Date.now().toString(36)}`;
}

interface UserProfile {
  id: number | bigint | string;
  login: string;
  name: string;
  email: string;
  emailVerified: boolean;
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export type FetchLike = typeof fetch;

export interface OAuthClientCredentials {
  clientId?: string;
  clientSecret?: string;
}

export async function exchangeGitHubCode(
  code: string,
  callbackUrl: string,
  fetchImpl: FetchLike = fetch,
  credentials?: OAuthClientCredentials,
): Promise<UserProfile> {
  const clientId = credentials?.clientId ?? getProviderClientId('github');
  const clientSecret = credentials?.clientSecret ?? getProviderClientSecret('github');

  if (!clientId || !clientSecret) {
    throw new OAuthError(503, 'GitHub client secret is not configured.');
  }

  const tokenRes = await fetchImpl('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: callbackUrl,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!tokenRes.ok) {
    throw new OAuthError(502, 'GitHub token exchange failed. Please try signing in again.');
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };

  if (!tokenData.access_token) {
    throw new OAuthError(
      502,
      tokenData.error_description || 'GitHub did not return an access token.',
    );
  }

  const userRes = await fetchImpl('https://api.github.com/user', {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'DeployMe',
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!userRes.ok) {
    throw new OAuthError(502, 'Unable to fetch GitHub profile.');
  }

  const userData = (await userRes.json()) as {
    id: number;
    login: string;
    name?: string | null;
    email?: string | null;
  };

  const emailsRes = await fetchImpl('https://api.github.com/user/emails', {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'DeployMe',
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!emailsRes.ok) {
    throw new OAuthError(
      502,
      'Unable to verify your GitHub email address. Please ensure email permission is granted.',
    );
  }

  const emailsPayload = (await emailsRes.json()) as unknown;
  if (!Array.isArray(emailsPayload)) {
    throw new OAuthError(502, 'GitHub returned an invalid email list.');
  }

  const verifiedEmails = emailsPayload.filter(
    (entry): entry is { email: string; primary: boolean; verified: boolean } =>
      typeof entry === 'object' &&
      entry !== null &&
      typeof (entry as { email?: unknown }).email === 'string' &&
      (entry as { verified?: unknown }).verified === true,
  );

  const primaryVerified = verifiedEmails.find((e) => e.primary === true);
  const profileVerified =
    typeof userData.email === 'string'
      ? verifiedEmails.find(
          (e) => normalizeEmail(e.email) === normalizeEmail(userData.email!),
        )
      : undefined;
  const verifiedEmail =
    primaryVerified?.email ?? profileVerified?.email ?? verifiedEmails[0]?.email;

  if (!verifiedEmail) {
    throw new OAuthError(
      403,
      'Your GitHub account must have a verified email address to sign in.',
      'UNVERIFIED_OAUTH_EMAIL',
    );
  }

  return {
    id: userData.id,
    login: userData.login,
    name: userData.name || userData.login,
    email: verifiedEmail,
    emailVerified: true,
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token,
    expiresIn: tokenData.expires_in,
  };
}

export async function exchangeGoogleCode(
  code: string,
  callbackUrl: string,
  fetchImpl: FetchLike = fetch,
  credentials?: OAuthClientCredentials,
): Promise<UserProfile> {
  const clientId = credentials?.clientId ?? getProviderClientId('google');
  const clientSecret = credentials?.clientSecret ?? getProviderClientSecret('google');

  if (!clientId || !clientSecret) {
    throw new OAuthError(503, 'Google client secret is not configured.');
  }

  const tokenRes = await fetchImpl('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: callbackUrl,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!tokenRes.ok) {
    throw new OAuthError(502, 'Google token exchange failed. Please try signing in again.');
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error_description?: string;
  };

  if (!tokenData.access_token) {
    throw new OAuthError(
      502,
      tokenData.error_description || 'Google did not return an access token.',
    );
  }

  const userRes = await fetchImpl('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'DeployMe',
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!userRes.ok) {
    throw new OAuthError(502, 'Unable to fetch Google profile.');
  }

  const userData = (await userRes.json()) as {
    sub?: string;
    name?: string | null;
    email?: string | null;
    email_verified?: boolean;
  };

  if (!userData.sub || typeof userData.sub !== 'string') {
    throw new OAuthError(502, 'Google did not return a valid account identifier.');
  }

  if (!userData.email) {
    throw new OAuthError(
      400,
      'Your Google account does not have an email address available.',
    );
  }

  if (userData.email_verified !== true) {
    throw new OAuthError(
      403,
      'Your Google email address must be verified before signing in.',
      'UNVERIFIED_OAUTH_EMAIL',
    );
  }

  const username = userData.email.split('@')[0] || 'user';

  return {
    id: userData.sub,
    login: username,
    name: userData.name || username,
    email: userData.email,
    emailVerified: true,
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token,
    expiresIn: tokenData.expires_in,
  };
}

export async function completeOAuthLogin({
  provider,
  state,
  code,
  callbackBaseUrl,
  fetchImpl = fetch,
}: {
  provider: OAuthProvider;
  state: string;
  code: string;
  callbackBaseUrl: string;
  fetchImpl?: FetchLike;
}) {
  const now = new Date();
  const stateHash = hashState(state);

  const consumed = await prisma.oAuthLoginChallenge.updateMany({
    where: {
      stateHash,
      provider,
      consumedAt: null,
      expiresAt: { gt: now },
    },
    data: {
      consumedAt: now,
    },
  });

  if (consumed.count !== 1) {
    throw new OAuthError(
      400,
      'Sign-in authorization session expired or was already used. Please try again.',
      'INVALID_OAUTH_STATE',
    );
  }

  const challenge = await prisma.oAuthLoginChallenge.findUnique({
    where: { stateHash },
    select: { targetHost: true },
  });

  const targetHost = (challenge?.targetHost as TargetHost) || 'app';
  const callbackUrl = `${callbackBaseUrl.replace(/\/$/, '')}/integrations/oauth/callback?provider=${provider}`;

  let profile: UserProfile;

  if (provider === 'github') {
    profile = await exchangeGitHubCode(code, callbackUrl, fetchImpl);
  } else {
    profile = await exchangeGoogleCode(code, callbackUrl, fetchImpl);
  }

  if (!profile.emailVerified) {
    throw new OAuthError(
      403,
      'Your email address must be verified by the identity provider before signing in.',
      'UNVERIFIED_OAUTH_EMAIL',
    );
  }

  const normalizedEmail = normalizeEmail(profile.email);

  const user = await prisma.$transaction(async (tx) => {
    const providerLinkedUser =
      provider === 'github'
        ? await tx.gitHubConnection.findUnique({
            where: { githubUserId: BigInt(profile.id) },
            select: { userId: true },
          })
        : await tx.googleConnection.findUnique({
            where: { googleSub: String(profile.id) },
            select: { userId: true },
          });

    let existingUser = await tx.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        githubConnection: true,
        googleConnection: true,
      },
    });

    if (providerLinkedUser && (!existingUser || existingUser.id !== providerLinkedUser.userId)) {
      throw new OAuthError(
        409,
        `This ${provider === 'github' ? 'GitHub' : 'Google'} account is already linked to another DeployMe user.`,
        'OAUTH_IDENTITY_CONFLICT',
      );
    }

    if (targetHost === 'admin') {
      if (
        !existingUser ||
        (existingUser.platformRole !== 'SUPER_ADMIN' && existingUser.platformRole !== 'SITE_ADMIN')
      ) {
        throw new OAuthError(
          403,
          'This account is not authorized for administrator access.',
          'UNAUTHORIZED_ADMIN',
        );
      }
    }

    if (existingUser) {
      if (existingUser.suspendedAt !== null) {
        throw new AccountUnavailableError();
      }

      if (provider === 'github') {
        const githubUserId = BigInt(profile.id);
        if (
          existingUser.githubConnection &&
          existingUser.githubConnection.githubUserId !== githubUserId
        ) {
          throw new OAuthError(
            409,
            'This account is already linked to a different GitHub user.',
            'OAUTH_IDENTITY_CONFLICT',
          );
        }

        if (!existingUser.githubConnection && env.GITHUB_TOKEN_ENCRYPTION_KEY) {
          try {
            const encAccessToken = encryptGitHubToken(
              profile.accessToken,
              existingUser.id,
              'access',
            );
            const encRefreshToken = profile.refreshToken
              ? encryptGitHubToken(profile.refreshToken, existingUser.id, 'refresh')
              : null;

            await tx.gitHubConnection.create({
              data: {
                userId: existingUser.id,
                githubUserId,
                githubLogin: profile.login,
                accessTokenEncrypted: encAccessToken,
                refreshTokenEncrypted: encRefreshToken,
                accessTokenExpiresAt: profile.expiresIn
                  ? new Date(Date.now() + profile.expiresIn * 1000)
                  : null,
              },
            });
          } catch (err) {
            logger.warn({ err }, 'Could not save GitHub connection on login');
          }
        }
      } else {
        const googleSub = String(profile.id);
        if (existingUser.googleConnection && existingUser.googleConnection.googleSub !== googleSub) {
          throw new OAuthError(
            409,
            'This account is already linked to a different Google account.',
            'OAUTH_IDENTITY_CONFLICT',
          );
        }

        if (!existingUser.googleConnection) {
          await tx.googleConnection.create({
            data: {
              userId: existingUser.id,
              googleSub,
              googleEmail: normalizedEmail,
            },
          });
        }
      }

      return existingUser;
    }

    const cleanUsername = await generateCleanUsername(profile.login, tx);

    const newUser = await tx.user.create({
      data: {
        email: normalizedEmail,
        name: profile.name,
        username: cleanUsername,
        onboardingCompletedAt: profile.name ? new Date() : null,
      },
    });

    if (provider === 'github') {
      if (env.GITHUB_TOKEN_ENCRYPTION_KEY) {
        try {
          const encAccessToken = encryptGitHubToken(profile.accessToken, newUser.id, 'access');
          const encRefreshToken = profile.refreshToken
            ? encryptGitHubToken(profile.refreshToken, newUser.id, 'refresh')
            : null;

          await tx.gitHubConnection.create({
            data: {
              userId: newUser.id,
              githubUserId: BigInt(profile.id),
              githubLogin: profile.login,
              accessTokenEncrypted: encAccessToken,
              refreshTokenEncrypted: encRefreshToken,
              accessTokenExpiresAt: profile.expiresIn
                ? new Date(Date.now() + profile.expiresIn * 1000)
                : null,
            },
          });
        } catch (err) {
          logger.warn({ err }, 'Could not save GitHub connection on new user registration');
        }
      }
    } else {
      await tx.googleConnection.create({
        data: {
          userId: newUser.id,
          googleSub: String(profile.id),
          googleEmail: normalizedEmail,
        },
      });
    }

    return newUser;
  });

  const session = await createSession(user.id);

  return {
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      platformRole: user.platformRole,
      onboardingCompletedAt: user.onboardingCompletedAt,
    },
    session,
    targetHost,
  };
}
