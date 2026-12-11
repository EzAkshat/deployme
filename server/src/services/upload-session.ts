import { randomBytes, createHash } from 'node:crypto';
import { HeadObjectCommand, PutObjectCommand, S3ServiceException } from '@aws-sdk/client-s3';
import mime from 'mime-types';

import { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { r2, r2BucketName } from '../config/r2.js';
import { UPLOAD_LIMITS } from '../config/upload-limits.js';
import {
  createArtifactPrefix,
  createArtifactObjectKey,
  uploadArtifactFile,
} from './artifact-object.js';
import { registerArtifactUploadAttempt } from './artifact-upload-attempts.js';
import { finalizeDeployment } from './deployment-finalization.js';
import { reconcileDeploymentRoute } from './deployment-routing.js';
import {
  assertDeploymentQuotaAvailable,
  enforceProjectDeploymentQuota,
  lockDeploymentQuota,
  type DeploymentQuotaScope,
} from './deployment-quota.js';
import { lockActiveAccount } from './account-availability.js';
import { lockTeamForMutation } from './team-lock.js';
import {
  canDeployToProject,
  getProjectPermissions,
  ProjectAuthorizationError,
} from './project-authorization.js';
import { normalizeProjectSubdomain } from './project-subdomain.js';
import {
  validateUploadManifest,
  UploadValidationError,
  type UploadManifestItem,
  normalizeUploadPath,
} from './upload-validation.js';
import { processArtifactUploadCleanup } from './artifact-upload-cleanup.js';

export class UploadSessionError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number = 400,
  ) {
    super(message);
    this.name = 'UploadSessionError';
  }
}

export interface InitializeUploadInput {
  userId: number;
  // If creating a new project:
  name?: string;
  slug?: string;
  subdomain?: string;
  teamId?: string;
  grantCreatorDeploy?: boolean;
  // If deploying to an existing project:
  projectId?: string;
  // Deployment options:
  spaFallback?: boolean;
  manifest: UploadManifestItem[];
  clientRootPath?: string;
}

export interface InitializeUploadResult {
  uploadId: string;
  projectId: string;
  deploymentId: string;
  subdomain: string;
  expiresAt: string;
  expectedFiles: number;
  expectedBytes: number;
}

/**
 * Initializes a new upload session, validating manifest, quotas, permissions,
 * and creating the project/deployment records atomically.
 */
export async function initializeUploadSession(
  input: InitializeUploadInput,
): Promise<InitializeUploadResult> {
  const { userId, manifest } = input;

  // 1. Verify user account state (must not be suspended)
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, suspendedAt: true },
  });

  if (!user || user.suspendedAt !== null) {
    throw new UploadSessionError('ACCOUNT_SUSPENDED', 'Your account is suspended.', 403);
  }

  // 2. Validate manifest upfront
  const validatedManifest = validateUploadManifest(manifest);

  // 3. Enforce concurrent active upload limit per user
  const activeUploadsCount = await prisma.uploadSession.count({
    where: {
      userId,
      status: 'UPLOADING',
      expiresAt: { gt: new Date() },
    },
  });

  if (activeUploadsCount >= UPLOAD_LIMITS.MAX_CONCURRENT_UPLOADS_PER_USER) {
    throw new UploadSessionError(
      'CONCURRENT_UPLOAD_LIMIT_EXCEEDED',
      `You have ${activeUploadsCount} active uploads in progress. Maximum allowed is ${UPLOAD_LIMITS.MAX_CONCURRENT_UPLOADS_PER_USER}. Wait for existing uploads to complete or cancel them.`,
      429,
    );
  }

  // 4. Handle either existing project redeployment or new project creation
  const isExistingProject = Boolean(input.projectId);

  return prisma.$transaction(async (tx) => {
    let projectId: string;
    let subdomain: string;
    let spaFallback = Boolean(input.spaFallback);
    let quotaScope: DeploymentQuotaScope;

    if (isExistingProject) {
      // --- EXISTING PROJECT FLOW ---
      const existingProject = await tx.project.findUnique({
        where: { id: input.projectId! },
        select: {
          id: true,
          teamId: true,
          ownerUserId: true,
          archivedAt: true,
          subdomain: true,
          spaFallback: true,
        },
      });

      if (!existingProject || existingProject.archivedAt !== null) {
        throw new UploadSessionError(
          'PROJECT_NOT_FOUND',
          'The target project was not found or has been archived.',
          404,
        );
      }

      if (!existingProject.subdomain) {
        throw new UploadSessionError(
          'SUBDOMAIN_NOT_CONFIGURED',
          'Project does not have an assigned subdomain.',
          400,
        );
      }

      if (existingProject.teamId !== null) {
        await lockTeamForMutation(tx, existingProject.teamId);
      }

      // Re-verify authorization
      const canDeploy = await canDeployToProject(userId, existingProject.id);
      if (!canDeploy) {
        throw new UploadSessionError(
          'PERMISSION_DENIED',
          'You do not have deployment permission for this project.',
          403,
        );
      }

      projectId = existingProject.id;
      subdomain = existingProject.subdomain;
      spaFallback = input.spaFallback ?? existingProject.spaFallback;

      quotaScope =
        existingProject.teamId !== null
          ? { kind: 'team', teamId: existingProject.teamId }
          : { kind: 'personal', userId: existingProject.ownerUserId! };

      await lockDeploymentQuota(tx, quotaScope);
      await assertDeploymentQuotaAvailable(tx, quotaScope);

      if (existingProject.teamId !== null) {
        await lockActiveAccount(tx, userId);
      }

      // Update spaFallback on the project if explicitly changed
      if (input.spaFallback !== undefined && input.spaFallback !== existingProject.spaFallback) {
        await tx.project.update({
          where: { id: projectId },
          data: { spaFallback: input.spaFallback },
        });
      }
    } else {
      // --- NEW PROJECT CREATION FLOW ---
      const name = (input.name ?? '').trim();
      const rawSubdomain = (input.subdomain ?? '').trim().toLowerCase();

      if (!name || name.length > 100) {
        throw new UploadSessionError('INVALID_NAME', 'Project name is required (1-100 characters).', 400);
      }

      const normalizedSub = normalizeProjectSubdomain(rawSubdomain);
      if (!normalizedSub) {
        throw new UploadSessionError(
          'INVALID_SUBDOMAIN',
          'Please choose a valid subdomain (1-63 alphanumeric chars or hyphens). Platform names are reserved.',
          400,
        );
      }

      const slug = (input.slug ?? normalizedSub).trim().toLowerCase();

      if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
        throw new UploadSessionError(
          'INVALID_SLUG',
          'Slug must contain only lowercase alphanumeric characters and single hyphens.',
          400,
        );
      }

      // Check subdomain uniqueness
      const existingWithSub = await tx.project.findFirst({
        where: {
          OR: [{ subdomain: normalizedSub }, { slug: normalizedSub }],
        },
        select: { id: true },
      });

      if (existingWithSub) {
        throw new UploadSessionError(
          'SUBDOMAIN_TAKEN',
          `The subdomain "${normalizedSub}" is already taken. Please choose another.`,
          409,
        );
      }

      subdomain = normalizedSub;

      if (input.teamId) {
        // Team project creation
        await lockTeamForMutation(tx, input.teamId);

        const membership = await tx.teamMembership.findUnique({
          where: { teamId_userId: { teamId: input.teamId, userId } },
          select: { role: true },
        });

        if (!membership || (membership.role !== 'OWNER' && membership.role !== 'MANAGER')) {
          throw new UploadSessionError(
            'TEAM_ACCESS_DENIED',
            'You must be a team owner or manager to create projects.',
            403,
          );
        }

        quotaScope = { kind: 'team', teamId: input.teamId };
        await lockDeploymentQuota(tx, quotaScope);
        await assertDeploymentQuotaAvailable(tx, quotaScope);
        await lockActiveAccount(tx, userId);

        const project = await tx.project.create({
          data: {
            teamId: input.teamId,
            name,
            slug,
            subdomain,
            spaFallback,
            source: 'UPLOAD',
            rootDirectory: '.',
          },
          select: { id: true },
        });

        projectId = project.id;
      } else {
        // Personal project creation
        quotaScope = { kind: 'personal', userId };
        await lockDeploymentQuota(tx, quotaScope);
        await assertDeploymentQuotaAvailable(tx, quotaScope);

        const project = await tx.project.create({
          data: {
            ownerUserId: userId,
            name,
            slug,
            subdomain,
            spaFallback,
            source: 'UPLOAD',
            rootDirectory: '.',
          },
          select: { id: true },
        });

        projectId = project.id;
      }
    }

    // 5. Generate processing token and R2 staging prefix
    const processingToken = randomBytes(16).toString('hex');

    // 6. Create Deployment record
    const initialLog = `[DeployMe] Upload deployment initialized with ${validatedManifest.fileCount} files (${(validatedManifest.totalBytes / 1024).toFixed(1)} KB).\n`;
    const deployment = await tx.deployment.create({
      data: {
        projectId,
        commitSha: null,
        source: 'UPLOAD',
        status: 'BUILDING',
        processingToken,
        processingStartedAt: new Date(),
        buildSettings: {
          source: 'UPLOAD',
          spaFallback,
          fileCount: validatedManifest.fileCount,
          totalBytes: validatedManifest.totalBytes,
        },
        logText: initialLog,
        logBytes: Buffer.byteLength(initialLog, 'utf8'),
      },
      select: { id: true },
    });

    const prefix = createArtifactPrefix(projectId, deployment.id, processingToken);

    // 7. Register ArtifactUploadAttempt (integrates with artifact-upload-cleanup)
    await tx.artifactUploadAttempt.create({
      data: {
        deploymentId: deployment.id,
        projectId,
        processingToken,
        artifactBucket: r2BucketName,
        artifactPrefix: prefix,
        status: 'UPLOADING',
      },
    });

    // 8. Create UploadSession
    const expiresAt = new Date(Date.now() + UPLOAD_LIMITS.SESSION_TTL_MS);

    const session = await tx.uploadSession.create({
      data: {
        projectId,
        deploymentId: deployment.id,
        userId,
        processingToken,
        status: 'UPLOADING',
        expectedFiles: validatedManifest.fileCount,
        expectedBytes: BigInt(validatedManifest.totalBytes),
        fileManifest: validatedManifest.items as unknown as Prisma.InputJsonValue,
        clientRootPath: input.clientRootPath ?? null,
        expiresAt,
      },
      select: { id: true },
    });

    return {
      uploadId: session.id,
      projectId,
      deploymentId: deployment.id,
      subdomain,
      expiresAt: expiresAt.toISOString(),
      expectedFiles: validatedManifest.fileCount,
      expectedBytes: validatedManifest.totalBytes,
    };
  });
}

type StoredManifestItem = UploadManifestItem & {
  uploaded?: boolean;
  uploadedSha256?: string;
};

/**
 * Handles individual file upload chunk/stream for an active upload session.
 */
export async function receiveUploadFile(
  userId: number,
  uploadId: string,
  rawPath: string,
  body: Buffer,
): Promise<{ path: string; size: number; sha256: string }> {
  const normalizedPath = normalizeUploadPath(rawPath);

  // 1. Fetch upload session
  const session = await prisma.uploadSession.findUnique({
    where: { id: uploadId },
    include: {
      project: {
        select: {
          id: true,
          archivedAt: true,
          ownerUserId: true,
          teamId: true,
        },
      },
    },
  });

  if (!session || session.userId !== userId) {
    throw new UploadSessionError('UPLOAD_NOT_FOUND', 'Upload session not found.', 404);
  }

  if (session.status !== 'UPLOADING') {
    throw new UploadSessionError(
      'INVALID_SESSION_STATUS',
      `Upload session is not active (status: ${session.status}).`,
      409,
    );
  }

  if (session.expiresAt.getTime() < Date.now()) {
    throw new UploadSessionError(
      'SESSION_EXPIRED',
      'Upload session has expired. Please initiate a new upload.',
      410,
    );
  }

  // 2. Re-verify user and project authorization
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { suspendedAt: true },
  });

  if (!user || user.suspendedAt !== null) {
    throw new UploadSessionError('ACCOUNT_SUSPENDED', 'Account has been suspended.', 403);
  }

  if (session.project.archivedAt !== null) {
    throw new UploadSessionError('PROJECT_ARCHIVED', 'Project has been archived.', 410);
  }

  const canDeploy = await canDeployToProject(userId, session.projectId);
  if (!canDeploy) {
    throw new UploadSessionError(
      'PERMISSION_DENIED',
      'You no longer have deploy permission for this project.',
      403,
    );
  }

  // 3. Verify path, byte size, and SHA-256 integrity against the registered manifest
  const manifest = (session.fileManifest ?? []) as unknown as StoredManifestItem[];
  const manifestItem = manifest.find((item) => item.path === normalizedPath);

  if (!manifestItem) {
    throw new UploadSessionError(
      'PATH_NOT_IN_MANIFEST',
      `File path "${normalizedPath}" was not registered in the upload manifest.`,
      400,
    );
  }

  if (body.length > UPLOAD_LIMITS.MAX_FILE_BYTES) {
    throw new UploadSessionError(
      'FILE_TOO_LARGE',
      `File exceeds maximum limit of ${UPLOAD_LIMITS.MAX_FILE_BYTES / 1024 / 1024} MB.`,
      400,
    );
  }

  if (body.length !== manifestItem.size) {
    throw new UploadSessionError(
      'FILE_SIZE_MISMATCH',
      `File "${normalizedPath}" size (${body.length} bytes) does not match manifest size (${manifestItem.size} bytes).`,
      400,
    );
  }

  const sha256 = createHash('sha256').update(body).digest('hex');

  if (manifestItem.sha256 && sha256 !== manifestItem.sha256) {
    throw new UploadSessionError(
      'FILE_HASH_MISMATCH',
      `File "${normalizedPath}" integrity checksum does not match manifest.`,
      400,
    );
  }

  // 4. Upload file directly to R2 under deployment staging prefix
  const prefix = createArtifactPrefix(
    session.projectId,
    session.deploymentId,
    session.processingToken,
  );

  const mediaType = mime.lookup(normalizedPath) || 'application/octet-stream';
  const contentType = mime.contentType(mediaType) || mediaType;

  const key = createArtifactObjectKey(prefix, normalizedPath);

  await r2.send(
    new PutObjectCommand({
      Bucket: r2BucketName,
      Key: key,
      Body: body,
      ContentLength: body.length,
      ContentType: contentType,
      CacheControl: 'no-cache',
      Metadata: { sha256 },
    }),
    { abortSignal: AbortSignal.timeout(UPLOAD_LIMITS.TRANSFER_TIMEOUT_MS) },
  );

  // 5. Idempotently mark the manifest item uploaded and recompute exact counters
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id"
      FROM "UploadSession"
      WHERE "id" = ${uploadId}
      FOR UPDATE
    `;

    const current = await tx.uploadSession.findUnique({
      where: { id: uploadId },
      select: {
        status: true,
        expiresAt: true,
        fileManifest: true,
      },
    });

    if (!current || current.status !== 'UPLOADING') {
      throw new UploadSessionError(
        'INVALID_SESSION_STATUS',
        `Upload session is no longer active (${current?.status ?? 'missing'}).`,
        409,
      );
    }

    if (current.expiresAt.getTime() < Date.now()) {
      throw new UploadSessionError(
        'SESSION_EXPIRED',
        'Upload session has expired. Please initiate a new upload.',
        410,
      );
    }

    const currentManifest = (current.fileManifest ?? []) as unknown as StoredManifestItem[];
    const updatedManifest = currentManifest.map((entry) =>
      entry.path === normalizedPath
        ? { ...entry, uploaded: true, uploadedSha256: sha256 }
        : entry,
    );

    const uploadedItems = updatedManifest.filter((entry) => entry.uploaded === true);
    const uploadedFiles = uploadedItems.length;
    const uploadedBytes = uploadedItems.reduce((sum, entry) => sum + entry.size, 0);

    await tx.uploadSession.update({
      where: { id: uploadId },
      data: {
        fileManifest: updatedManifest as unknown as Prisma.InputJsonValue,
        uploadedFiles,
        uploadedBytes: BigInt(uploadedBytes),
      },
    });
  });

  return { path: normalizedPath, size: body.length, sha256 };
}

/**
 * Finalizes an upload session after all files have transferred.
 * Validates completeness, updates deployment to READY, and sets up edge routing.
 */
export async function finalizeUploadSession(
  userId: number,
  uploadId: string,
): Promise<{ success: true; deploymentId: string; subdomain: string; url: string }> {
  // 1. Fetch session and related records
  const session = await prisma.uploadSession.findUnique({
    where: { id: uploadId },
    include: {
      project: {
        select: {
          id: true,
          subdomain: true,
          spaFallback: true,
          archivedAt: true,
          teamId: true,
          ownerUserId: true,
        },
      },
      deployment: {
        select: {
          id: true,
          status: true,
          processingToken: true,
        },
      },
    },
  });

  if (!session || session.userId !== userId) {
    throw new UploadSessionError('UPLOAD_NOT_FOUND', 'Upload session not found.', 404);
  }

  if (session.status !== 'UPLOADING') {
    throw new UploadSessionError(
      'INVALID_SESSION_STATUS',
      `Session cannot be finalized in status "${session.status}".`,
      409,
    );
  }

  if (session.expiresAt.getTime() < Date.now()) {
    throw new UploadSessionError('SESSION_EXPIRED', 'Upload session has expired.', 410);
  }

  if (!session.project.subdomain) {
    throw new UploadSessionError(
      'SUBDOMAIN_NOT_CONFIGURED',
      'Project does not have an assigned subdomain.',
      400,
    );
  }

  // 2. Re-verify user, project, and permissions
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { suspendedAt: true },
  });

  if (!user || user.suspendedAt !== null) {
    throw new UploadSessionError('ACCOUNT_SUSPENDED', 'Account has been suspended.', 403);
  }

  if (session.project.archivedAt !== null) {
    throw new UploadSessionError('PROJECT_ARCHIVED', 'Project has been archived.', 410);
  }

  const canDeploy = await canDeployToProject(userId, session.projectId);
  if (!canDeploy) {
    throw new UploadSessionError(
      'PERMISSION_DENIED',
      'You no longer have deployment permission for this project.',
      403,
    );
  }

  // 3. Verify all manifest files were uploaded and exist in R2 (including root index.html)
  const manifest = (session.fileManifest ?? []) as unknown as StoredManifestItem[];
  const missingFiles = manifest.filter((item) => item.uploaded !== true);

  if (missingFiles.length > 0) {
    throw new UploadSessionError(
      'INCOMPLETE_UPLOAD',
      `Upload is incomplete: ${missingFiles.length} file(s) from the manifest have not finished uploading (e.g. "${missingFiles[0]!.path}").`,
      400,
    );
  }

  const prefix = createArtifactPrefix(
    session.projectId,
    session.deploymentId,
    session.processingToken,
  );
  const indexKey = createArtifactObjectKey(prefix, 'index.html');

  try {
    await r2.send(
      new HeadObjectCommand({
        Bucket: r2BucketName,
        Key: indexKey,
      }),
      { abortSignal: AbortSignal.timeout(10_000) },
    );
  } catch (err) {
    if (err instanceof S3ServiceException && (err.name === 'NoSuchKey' || err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404)) {
      throw new UploadSessionError(
        'MISSING_ROOT_INDEX',
        'Verification failed: "index.html" was not found at the website root.',
        400,
      );
    }
    throw err;
  }

  // 4. Finalize the deployment using DeployMe's standard atomic publication pipeline
  const publishedAt = new Date();
  const totalFileBytes = Number(session.expectedBytes);
  const fileCount = session.expectedFiles;

  await finalizeDeployment({
    deploymentId: session.deploymentId,
    projectId: session.projectId,
    processingToken: session.processingToken,
    published: {
      artifactBucket: r2BucketName,
      artifactPrefix: prefix,
      fileCount,
      totalFileBytes,
    },
    renewQueueLock: async () => 1,
  });

  // 5. Append clean activity log records to Deployment
  const activityLogs =
    `[DeployMe] Upload received: ${fileCount} files (${(totalFileBytes / 1024).toFixed(1)} KB).\n` +
    `[DeployMe] Verified static site structure and manifest integrity (${fileCount} files, root index.html verified).\n` +
    `[DeployMe] Static site published to edge delivery.\n`;

  await prisma.deployment.update({
    where: { id: session.deploymentId },
    data: {
      logText: activityLogs,
      logBytes: Buffer.byteLength(activityLogs, 'utf8'),
      logUpdatedAt: publishedAt,
    },
  });

  // 6. Mark upload session as COMPLETED
  await prisma.uploadSession.updateMany({
    where: {
      id: uploadId,
      status: 'UPLOADING',
    },
    data: {
      status: 'COMPLETED',
      completedAt: publishedAt,
      uploadedFiles: fileCount,
      uploadedBytes: session.expectedBytes,
    },
  });

  // 7. Immediately reconcile route so the website is reachable without waiting on outbox
  try {
    await reconcileDeploymentRoute(session.deploymentId, session.projectId);
  } catch (routeErr) {
    // If immediate routing encounters conflict, the outbox worker will retry it
    logger.warn(
      { err: routeErr, projectId: session.projectId, deploymentId: session.deploymentId },
      'Immediate delivery route reconciliation failed, queued for outbox',
    );
  }

  const subdomain = session.project.subdomain;
  const url = `https://${subdomain}.${env.DEPLOY_DOMAIN}`;

  return {
    success: true,
    deploymentId: session.deploymentId,
    subdomain,
    url,
  };
}

/**
 * Cancels an active upload session, marking the deployment cancelled
 * and queueing staged R2 objects for cleanup.
 */
export async function cancelUploadSession(
  userId: number,
  uploadId: string,
): Promise<{ success: true }> {
  const session = await prisma.uploadSession.findUnique({
    where: { id: uploadId },
  });

  if (!session || session.userId !== userId) {
    throw new UploadSessionError('UPLOAD_NOT_FOUND', 'Upload session not found.', 404);
  }

  if (session.status !== 'UPLOADING' && session.status !== 'PENDING') {
    return { success: true };
  }

  const now = new Date();

  await prisma.$transaction(async (tx) => {
    await tx.uploadSession.update({
      where: { id: uploadId },
      data: {
        status: 'CANCELLED',
        cancelledAt: now,
      },
    });

    await tx.deployment.update({
      where: { id: session.deploymentId },
      data: {
        status: 'CANCELLED',
        failureReason: 'Upload cancelled by user.',
        buildFinishedAt: now,
      },
    });

    await tx.artifactUploadAttempt.updateMany({
      where: {
        deploymentId: session.deploymentId,
        processingToken: session.processingToken,
        status: 'UPLOADING',
      },
      data: {
        status: 'CLEANUP_PENDING',
        cleanupAfter: now,
      },
    });
  });

  // Trigger cleanup in background
  void processArtifactUploadCleanup().catch((err) =>
    logger.error({ err, uploadId }, 'Background artifact cleanup after upload cancel error'),
  );

  return { success: true };
}

/**
 * Retrieves upload session status and progress.
 */
export async function getUploadSessionStatus(userId: number, uploadId: string) {
  const session = await prisma.uploadSession.findUnique({
    where: { id: uploadId },
    select: {
      id: true,
      projectId: true,
      deploymentId: true,
      userId: true,
      status: true,
      expectedFiles: true,
      expectedBytes: true,
      uploadedFiles: true,
      uploadedBytes: true,
      expiresAt: true,
      completedAt: true,
      cancelledAt: true,
      project: {
        select: {
          name: true,
          subdomain: true,
        },
      },
      deployment: {
        select: {
          status: true,
          failureReason: true,
        },
      },
    },
  });

  if (!session || session.userId !== userId) {
    throw new UploadSessionError('UPLOAD_NOT_FOUND', 'Upload session not found.', 404);
  }

  return {
    ...session,
    expectedBytes: Number(session.expectedBytes),
    uploadedBytes: Number(session.uploadedBytes),
  };
}

/**
 * Cleanup helper for expired / abandoned uploads.
 */
export async function cleanExpiredUploadSessions(): Promise<number> {
  const now = new Date();

  const expiredSessions = await prisma.uploadSession.findMany({
    where: {
      status: { in: ['PENDING', 'UPLOADING'] },
      expiresAt: { lte: now },
    },
    select: {
      id: true,
      deploymentId: true,
      processingToken: true,
    },
    take: 50,
  });

  if (expiredSessions.length === 0) return 0;

  let cleaned = 0;

  for (const session of expiredSessions) {
    const expired = await prisma.$transaction(async (tx) => {
      const updated = await tx.uploadSession.updateMany({
        where: {
          id: session.id,
          status: { in: ['PENDING', 'UPLOADING'] },
          expiresAt: { lte: now },
        },
        data: { status: 'EXPIRED' },
      });

      if (updated.count !== 1) {
        return false;
      }

      await tx.deployment.updateMany({
        where: {
          id: session.deploymentId,
          status: 'BUILDING',
          processingToken: session.processingToken,
        },
        data: {
          status: 'FAILED',
          failureReason: 'Upload session expired before completion.',
          buildFinishedAt: now,
          processingToken: null,
          processingStartedAt: null,
        },
      });

      await tx.artifactUploadAttempt.updateMany({
        where: {
          deploymentId: session.deploymentId,
          processingToken: session.processingToken,
          status: 'UPLOADING',
        },
        data: {
          status: 'CLEANUP_PENDING',
          cleanupAfter: now,
        },
      });

      return true;
    });

    if (expired) cleaned++;
  }

  void processArtifactUploadCleanup().catch((err) =>
    logger.error({ err }, 'Cleanup of expired upload artifacts failed'),
  );

  return cleaned;
}
