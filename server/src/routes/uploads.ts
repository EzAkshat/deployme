import { Router, type Request, type Response, raw } from 'express';
import { z } from 'zod';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

import { logger } from '../config/logger.js';
import { requireAuth } from '../middleware/require-auth.js';
import { requireTrustedOrigin } from '../middleware/require-origin.js';
import { ResilientRedisRateLimitStore } from '../middleware/rate-limit-store.js';
import { UPLOAD_LIMITS } from '../config/upload-limits.js';
import {
  initializeUploadSession,
  receiveUploadFile,
  finalizeUploadSession,
  cancelUploadSession,
  getUploadSessionStatus,
  UploadSessionError,
} from '../services/upload-session.js';
import { UploadValidationError } from '../services/upload-validation.js';
import { DeploymentQuotaError } from '../services/deployment-quota.js';
import { ProjectAuthorizationError } from '../services/project-authorization.js';

export const uploadsRouter = Router();

// --- RATE LIMITERS ---
// Memory-backed rate limiters per server instance; protects against flood attacks.
function uploadKeyGenerator(req: Request, res: Response): string {
  const userId = res.locals?.authenticatedUser?.id;
  return userId ? `user:${userId}` : `ip:${ipKeyGenerator(req.ip ?? '127.0.0.1')}`;
}

const uploadInitRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: new ResilientRedisRateLimitStore('upload-init'),
  keyGenerator: uploadKeyGenerator,
  message: {
    error: {
      message: 'Too many upload initialization requests. Please wait before creating more uploads.',
    },
  },
});

const uploadTransferRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 2_000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: new ResilientRedisRateLimitStore('upload-transfer'),
  keyGenerator: uploadKeyGenerator,
  message: {
    error: {
      message: 'File transfer rate limit reached. Please throttle upload requests.',
    },
  },
});

const uploadFinalizeRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: new ResilientRedisRateLimitStore('upload-finalize'),
  keyGenerator: uploadKeyGenerator,
  message: {
    error: {
      message: 'Too many upload finalization requests. Please wait a moment.',
    },
  },
});

// --- INPUT SCHEMAS ---
const manifestItemSchema = z.object({
  path: z.string().trim().min(1).max(1024),
  size: z.number().int().nonnegative().max(UPLOAD_LIMITS.MAX_FILE_BYTES),
  sha256: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  mimeType: z.string().optional(),
});

const initializeUploadSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .optional(),
    subdomain: z
      .string()
      .trim()
      .min(1)
      .max(63)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .optional(),
    teamId: z.string().trim().min(1).max(128).optional(),
    grantCreatorDeploy: z.boolean().optional(),
    projectId: z.string().trim().min(1).max(128).optional(),
    spaFallback: z.boolean().optional(),
    manifest: z.array(manifestItemSchema).min(1).max(UPLOAD_LIMITS.MAX_FILE_COUNT),
    clientRootPath: z.string().trim().max(255).optional(),
  })
  .strict();

function handleUploadError(res: Response, error: unknown, defaultMessage: string): void {
  if (error instanceof DeploymentQuotaError) {
    res.setHeader('Retry-After', '30');
    res.status(429).json({
      error: {
        code: error.code,
        message: error.message,
        limit: error.limit,
        activeCount: error.activeCount,
      },
    });
    return;
  }

  if (error instanceof UploadValidationError) {
    res.status(400).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  if (error instanceof UploadSessionError) {
    res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  if (error instanceof ProjectAuthorizationError) {
    res.status(403).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  logger.error({ err: error }, defaultMessage);
  res.status(500).json({
    error: {
      message: 'An unexpected error occurred during the upload operation.',
    },
  });
}

/**
 * POST /uploads/initialize (or /api/uploads/initialize via Next.js proxy)
 * Creates a new upload session, validating the manifest and reserving quota.
 */
uploadsRouter.post(
  '/initialize',
  requireTrustedOrigin,
  requireAuth,
  uploadInitRateLimit,
  async (req: Request, res: Response) => {
    const parseResult = initializeUploadSchema.safeParse(req.body);

    if (!parseResult.success) {
      res.status(400).json({
        error: {
          message: 'Invalid upload initialization input.',
          details: parseResult.error.flatten().fieldErrors,
        },
      });
      return;
    }

    try {
      const result = await initializeUploadSession({
        userId: res.locals.authenticatedUser.id,
        ...parseResult.data,
      });

      res.status(201).json({
        message: 'Upload session initialized successfully.',
        ...result,
      });
    } catch (error) {
      handleUploadError(res, error, 'Upload initialization failed');
    }
  },
);

/**
 * POST /uploads/:uploadId/file
 * Receives an individual file binary stream and stores it in staging under the upload prefix.
 */
uploadsRouter.post(
  '/:uploadId/file',
  requireTrustedOrigin,
  requireAuth,
  uploadTransferRateLimit,
  raw({
    type: () => true,
    limit: `${UPLOAD_LIMITS.MAX_FILE_BYTES}b`,
  }),
  async (req: Request, res: Response) => {
    const uploadId = typeof req.params.uploadId === 'string' ? req.params.uploadId : '';
    const uploadPathHeader = req.headers['x-upload-path'];
    const legacyPathHeader = req.headers['x-file-path'];
    const rawPath =
      (typeof uploadPathHeader === 'string' ? uploadPathHeader : '') ||
      (typeof legacyPathHeader === 'string' ? legacyPathHeader : '') ||
      (typeof req.query.path === 'string' ? req.query.path : '');

    if (!uploadId || !rawPath) {
      res.status(400).json({
        error: { message: 'Missing upload ID or file path ("X-Upload-Path" header).' },
      });
      return;
    }

    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);

    try {
      const result = await receiveUploadFile(
        res.locals.authenticatedUser.id,
        uploadId,
        rawPath,
        body,
      );

      res.status(200).json({
        message: 'File uploaded successfully.',
        file: result,
      });
    } catch (error) {
      handleUploadError(res, error, `Failed to upload file "${rawPath}"`);
    }
  },
);

/**
 * POST /uploads/:uploadId/finalize
 * Finalizes the upload, verifies all files exist and index.html is present, and publishes route.
 */
uploadsRouter.post(
  '/:uploadId/finalize',
  requireTrustedOrigin,
  requireAuth,
  uploadFinalizeRateLimit,
  async (req: Request, res: Response) => {
    const uploadId = typeof req.params.uploadId === 'string' ? req.params.uploadId : '';

    if (!uploadId) {
      res.status(400).json({ error: { message: 'Upload ID is required.' } });
      return;
    }

    try {
      const result = await finalizeUploadSession(res.locals.authenticatedUser.id, uploadId);

      res.status(200).json({
        message: 'Upload finalized and website published successfully.',
        ...result,
      });
    } catch (error) {
      handleUploadError(res, error, 'Upload finalization failed');
    }
  },
);

/**
 * POST /api/uploads/:uploadId/cancel
 * Cancels the upload and marks staging data for asynchronous cleanup.
 */
uploadsRouter.post(
  '/:uploadId/cancel',
  requireTrustedOrigin,
  requireAuth,
  async (req: Request, res: Response) => {
    const uploadId = typeof req.params.uploadId === 'string' ? req.params.uploadId : '';

    if (!uploadId) {
      res.status(400).json({ error: { message: 'Upload ID is required.' } });
      return;
    }

    try {
      const result = await cancelUploadSession(res.locals.authenticatedUser.id, uploadId);

      res.status(200).json({
        message: 'Upload session cancelled successfully.',
        ...result,
      });
    } catch (error) {
      handleUploadError(res, error, 'Upload cancellation failed');
    }
  },
);

/**
 * GET /api/uploads/:uploadId
 * Fetches status and progress of an upload session.
 */
uploadsRouter.get('/:uploadId', requireAuth, async (req: Request, res: Response) => {
  const uploadId = typeof req.params.uploadId === 'string' ? req.params.uploadId : '';

  if (!uploadId) {
    res.status(400).json({ error: { message: 'Upload ID is required.' } });
    return;
  }

  try {
    const session = await getUploadSessionStatus(res.locals.authenticatedUser.id, uploadId);

    res.status(200).json({ session });
  } catch (error) {
    handleUploadError(res, error, 'Failed to fetch upload session status');
  }
});
