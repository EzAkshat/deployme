import { logger } from '../config/logger.js';
import { dispatchDeploymentOutboxBatch } from '../services/deployment-outbox.js';
import { deploymentQueue } from '../queues/deployment-queue.js';
import { redisConnection } from '../config/redis.js';
import { prisma } from '../config/database.js';
import { processDeploymentRoutingOutbox } from '../services/deployment-routing-outbox.js';
import { r2 } from '../config/r2.js';
import { reconcileDeploymentQueueState } from '../services/deployment-recovery.js';
import { cleanupAbandonedBuildContainers } from '../services/build-container-cleanup.js';
import { processProjectArchiveOutbox } from '../services/project-archive-outbox.js';
import { cleanupAbandonedBuildTempDirectories } from '../services/build-temp-cleanup.js';
import { startWorkerHeartbeat } from '../services/worker-presence.js';
import { performance } from 'node:perf_hooks';
import { reconcileArtifactUploadAttempts } from '../services/artifact-upload-reconciliation.js';
import { processArtifactUploadCleanup } from '../services/artifact-upload-cleanup.js';
import { cleanExpiredUploadSessions } from '../services/upload-session.js';

const POLL_INTERVAL_MS = 2_000;
const SHUTDOWN_TIMEOUT_MS = 120_000;
// Operational threshold for detecting a poll that stops making progress.
const POLL_PROGRESS_TIMEOUT_MS = 5 * 60_000;

let lastCompletedPollAt: number | undefined;

let stopping = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let activePoll: Promise<void> | undefined;

const heartbeat = startWorkerHeartbeat(
  'outbox',
  () =>
    !stopping &&
    redisConnection.status === 'ready' &&
    lastCompletedPollAt !== undefined &&
    performance.now() - lastCompletedPollAt < POLL_PROGRESS_TIMEOUT_MS,
);

async function poll(): Promise<void> {
  if (stopping) return;

  const [
    dispatchResult,
    routingResult,
    recoveryResult,
    cleanupResult,
    archiveResult,
    tempCleanupResult,
    artifactReconciliationResult,
    artifactCleanupResult,
    expiredUploadResult,
  ] = await Promise.allSettled([
    dispatchDeploymentOutboxBatch(),
    processDeploymentRoutingOutbox(),
    reconcileDeploymentQueueState(),
    cleanupAbandonedBuildContainers(),
    processProjectArchiveOutbox(),
    cleanupAbandonedBuildTempDirectories(),
    reconcileArtifactUploadAttempts(),
    processArtifactUploadCleanup(),
    cleanExpiredUploadSessions(),
  ]);

  if (dispatchResult.status === 'fulfilled') {
    if (dispatchResult.value > 0) {
      logger.info({ count: dispatchResult.value }, 'Dispatched deployment outbox event(s)');
    }
  } else {
    logger.error({ err: dispatchResult.reason }, 'Deployment outbox dispatch failed');
  }

  if (routingResult.status === 'rejected') {
    logger.error({ err: routingResult.reason }, 'Deployment routing processing failed');
  }

  if (recoveryResult.status === 'fulfilled') {
    if (recoveryResult.value > 0) {
      logger.info({ count: recoveryResult.value }, 'Reconciled unfinished deployment(s)');
    }
  } else {
    logger.error({ err: recoveryResult.reason }, 'Deployment recovery scan failed');
  }

  if (cleanupResult.status === 'fulfilled') {
    if (cleanupResult.value > 0) {
      logger.info({ count: cleanupResult.value }, 'Removed abandoned build container(s)');
    }
  } else {
    logger.error({ err: cleanupResult.reason }, 'Build container cleanup failed');
  }

  if (archiveResult.status === 'rejected') {
    logger.error({ err: archiveResult.reason }, 'Project archive processing failed');
  }
  if (tempCleanupResult.status === 'fulfilled') {
    if (tempCleanupResult.value > 0) {
      logger.info({ count: tempCleanupResult.value }, 'Removed abandoned build temporary folder(s)');
    }
  } else {
    logger.error({ err: tempCleanupResult.reason }, 'Build temporary-directory scan failed');
  }
  if (artifactReconciliationResult.status === 'fulfilled') {
    if (artifactReconciliationResult.value > 0) {
      logger.info(
        { count: artifactReconciliationResult.value },
        'Scheduled abandoned artifact upload(s) for cleanup',
      );
    }
  } else {
    logger.error({ err: artifactReconciliationResult.reason }, 'Artifact upload reconciliation failed');
  }
  if (artifactCleanupResult.status === 'rejected') {
    logger.error({ err: artifactCleanupResult.reason }, 'Artifact upload cleanup failed');
  }
  if (expiredUploadResult.status === 'fulfilled') {
    if (expiredUploadResult.value > 0) {
      logger.info({ count: expiredUploadResult.value }, 'Expired abandoned upload session(s)');
    }
  } else {
    logger.error({ err: expiredUploadResult.reason }, 'Expired upload session cleanup failed');
  }
  lastCompletedPollAt = performance.now();

  if (!stopping) {
    timer = setTimeout(() => {
      timer = undefined;
      activePoll = poll();
    }, POLL_INTERVAL_MS);
  }
}
async function shutdown(signal: string): Promise<void> {
  if (stopping) return;
  stopping = true;

  logger.info({ signal }, 'Stopping outbox dispatcher...');

  if (timer) {
    clearTimeout(timer);
    timer = undefined;
  }

  const timeout = setTimeout(() => {
    logger.error('Dispatcher shutdown timed out.');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  let failed = false;

  async function attempt(
    resource: string,
    cleanup: () => unknown | Promise<unknown>,
  ): Promise<void> {
    try {
      await cleanup();
    } catch (error: unknown) {
      failed = true;
      logger.error({ err: error, resource }, 'Dispatcher shutdown resource cleanup failed');
    }
  }

  await attempt('heartbeat', () => heartbeat.stop());

  // Let the current poll settle before closing its dependencies.
  await attempt('active poll', () => activePoll);

  await attempt('deployment queue', () => deploymentQueue.close());
  await attempt('Redis quit', () => redisConnection.quit());
  await attempt('Redis disconnect', () => redisConnection.disconnect());
  await attempt('database', () => prisma.$disconnect());
  await attempt('R2', () => r2.destroy());

  clearTimeout(timeout);
  process.exit(failed ? 1 : 0);
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

activePoll = poll();
