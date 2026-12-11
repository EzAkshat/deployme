import { UnrecoverableError, Worker, type Job } from 'bullmq';
import { logger } from '../config/logger.js';
import { recordSystemLog } from '../services/admin-logs.js';
import { randomUUID } from 'node:crypto';
import { readdir, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path, { isAbsolute, relative, resolve, sep } from 'node:path';
import { buildProjectArtifacts } from '../services/project-build.js';
import { DEPLOYMENT_QUEUE_NAME } from '../queues/deployment-queue.js';
import { redisConnection } from '../config/redis.js';
import { prisma } from '../config/database.js';
import {
  downloadRepositoryArchive,
  getConnectedRepositoryForDeployment,
} from '../services/github-app.js';
import { extractRepositoryArchive } from '../services/archive-extractor.js';
import { publishArtifacts } from '../services/artifact-publisher.js';
import { ContainerTimeoutError } from '../services/container-lifecycle.js';
import { ContainerCommandExitError } from '../services/container-command.js';
import {
  DeploymentBuildSettingsError,
  readDeploymentBuildSettings,
} from '../services/deployment-build-settings.js';
import { createDeploymentLogCollector } from '../services/deployment-logs.js';
import {
  claimDeploymentExecution,
  DEPLOYMENT_LOCK_DURATION_MS,
} from '../services/deployment-claim.js';
import { createBuildTempDirectory } from '../services/build-temp-directory.js';
import { startWorkerHeartbeat } from '../services/worker-presence.js';
import { finalizeDeployment } from '../services/deployment-finalization.js';
import { r2 } from '../config/r2.js';
import { BuildConfigurationError } from '../services/build-configuration-error.js';
import { DeploymentAccountSuspendedError } from '../services/deployment-account-guard.js';
import { decryptProjectSecret } from '../services/project-secret-encryption.js';
import {
  isAllowedProjectSecretName,
  normalizeRedactedSecretValues,
  redactSecretValues,
} from '../services/project-secret-policy.js';

// Allow active deployments to finish during planned shutdown.
// Exit earlier once worker.close() and resource cleanup complete.
const SHUTDOWN_TIMEOUT_MS = 30 * 60_000;
function resolveProjectRoot(sourceDirectory: string, rootDirectory: string): string {
  if (
    rootDirectory.trim().length === 0 ||
    isAbsolute(rootDirectory) ||
    /^[a-zA-Z]:/.test(rootDirectory) ||
    rootDirectory.includes('\\') ||
    rootDirectory.includes('\0')
  ) {
    throw new Error('Project root directory must be a safe relative path');
  }

  const sourceRoot = resolve(sourceDirectory);
  const projectRoot = resolve(sourceRoot, rootDirectory);
  const relativePath = relative(sourceRoot, projectRoot);

  if (relativePath === '..' || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    throw new Error('Project root directory escapes the repository');
  }

  return projectRoot;
}

async function findRepositoryRoot(sourceDirectory: string): Promise<string> {
  const entries = await readdir(sourceDirectory, {
    withFileTypes: true,
  });

  if (entries.length === 0) {
    throw new Error('Extracted repository archive is empty');
  }

  const directories = entries.filter((entry) => entry.isDirectory());
  const files = entries.filter((entry) => entry.isFile());

  if (files.length > 0) {
    return sourceDirectory;
  }

  // Unwrap the enclosing repository folder before applying rootDirectory.
  if (directories.length === 1) {
    return path.join(sourceDirectory, directories[0].name);
  }

  return sourceDirectory;
}
function resolveOutputDirectory(repositoryRoot: string, outputDirectory: string): string {
  if (
    outputDirectory.trim().length === 0 ||
    isAbsolute(outputDirectory) ||
    /^[a-zA-Z]:/.test(outputDirectory) ||
    outputDirectory.includes('\\') ||
    outputDirectory.includes('\0')
  ) {
    throw new Error('Output directory must be a safe relative path');
  }

  const projectRoot = resolve(repositoryRoot);
  const outputPath = resolve(projectRoot, outputDirectory);
  const relativePath = relative(projectRoot, outputPath);

  if (relativePath === '..' || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    throw new Error('Output directory escapes the project root');
  }

  return outputPath;
}
type DeploymentJobData = {
  deploymentId: string;
  projectId: string;
  commitSha: string;
  outboxEventId: string;
};

function isValidDeploymentJob(job: Job<DeploymentJobData>): boolean {
  const { deploymentId, projectId, commitSha, outboxEventId } = job.data;

  return (
    job.name === 'DEPLOYMENT_REQUESTED' &&
    typeof deploymentId === 'string' &&
    deploymentId.length > 0 &&
    typeof projectId === 'string' &&
    projectId.length > 0 &&
    typeof commitSha === 'string' &&
    /^[a-f0-9]{40}$/i.test(commitSha) &&
    typeof outboxEventId === 'string' &&
    outboxEventId.length > 0
  );
}
function getDeploymentFailureReason(error: unknown): string {
  if (error instanceof DeploymentBuildSettingsError) {
    return error.message;
  }
  if (error instanceof ContainerCommandExitError) {
    return `Install or build command exited with code ${error.exitCode}.`;
  }

  if (error instanceof ContainerTimeoutError) {
    return 'Deployment exceeded the build time limit.';
  }

  return 'Deployment failed during processing.';
}
async function processDeploymentJob(
  job: Job<DeploymentJobData>,
  queueToken?: string,
): Promise<void> {
  if (!isValidDeploymentJob(job)) {
    throw new Error('Invalid deployment job payload');
  }
  if (!queueToken) {
    throw new Error('Deployment queue ownership token is missing');
  }
  const { deploymentId, projectId, commitSha } = job.data;

  const deployment = await prisma.deployment.findUnique({
    where: { id: deploymentId },
    select: {
      id: true,
      projectId: true,
      commitSha: true,
      status: true,
      processingToken: true,
      buildSettings: true,
    },
  });

  if (!deployment || deployment.projectId !== projectId) {
    throw new Error('Deployment not found or project mismatch');
  }

  if (deployment.commitSha !== commitSha) {
    throw new Error('Deployment commit SHA does not match the queued job');
  }

  if (
    deployment.status === 'CANCELLED' ||
    deployment.status === 'READY' ||
    deployment.status === 'FAILED'
  ) {
    logger.info({ deploymentId, status: deployment.status }, 'Skipping deployment in terminal state');
    return;
  }

  const processingToken = randomUUID();

  const claimed = await claimDeploymentExecution(job, queueToken, processingToken);

  if (!claimed) {
    const current = await prisma.deployment.findUnique({
      where: { id: deploymentId },
      select: { status: true },
    });

    if (
      current &&
      (current.status === 'CANCELLED' || current.status === 'READY' || current.status === 'FAILED')
    ) {
      return;
    }

    throw new Error('Deployment execution could not acquire database ownership');
  }

  let workspace: string | undefined;
  let logs: Awaited<ReturnType<typeof createDeploymentLogCollector>> | undefined;
  let redactedSecretValues: string[] = [];
  try {
    try {
      logs = await createDeploymentLogCollector(deploymentId, projectId, processingToken);
    } catch (error) {
      logger.error({ err: error, deploymentId }, 'Deployment logs could not be initialized');
    }

    logs?.append(
      'system',
      `Starting queue execution ${job.attemptsStarted} ` +
        `(completed failed attempts: ${job.attemptsMade}) ` +
        `for commit ${commitSha}.`,
    );
    workspace = await createBuildTempDirectory('build', {
      deploymentId,
      processingToken,
    });
    const sourceDirectory = path.join(workspace, 'source');

    const buildSettings = readDeploymentBuildSettings(deployment.buildSettings);

    const repository = await getConnectedRepositoryForDeployment(projectId);

    if (!repository) {
      throw new Error('No connected GitHub repository found for this project');
    }

    if (repository.installation.installationId > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new Error('GitHub installation ID is out of range');
    }

    const installationId = Number(repository.installation.installationId);

    if (!Number.isSafeInteger(installationId) || installationId <= 0) {
      throw new Error('Invalid GitHub installation ID');
    }
    logs?.append('system', 'Downloading repository source.');
    const archive = await downloadRepositoryArchive(
      installationId,
      repository.owner,
      repository.name,
      commitSha,
    );

    logger.info(
      { deploymentId, projectId, commitSha, archiveBytes: archive.length },
      'GitHub repository archive downloaded',
    );
    logs?.append('system', 'Extracting repository source.');
    await extractRepositoryArchive(archive, sourceDirectory);

    logger.info(
      { deploymentId, projectId, commitSha, sourceDirectory },
      'GitHub repository archive extracted',
    );

    const extractedRepositoryRoot = await findRepositoryRoot(sourceDirectory);

    const repositoryRoot = resolveProjectRoot(extractedRepositoryRoot, buildSettings.rootDirectory);

    const rootStats = await stat(repositoryRoot);

    if (!rootStats.isDirectory()) {
      throw new Error('Configured project root must be a directory');
    }

    const outputPath = resolveOutputDirectory(repositoryRoot, buildSettings.outputDirectory);

    logger.info({ deploymentId, repositoryRoot, outputPath }, 'Project build paths resolved');

    const rawSecrets = await prisma.projectSecret.findMany({
      where: { projectId },
      select: { name: true, valueCiphertext: true },
    });

    const projectSecrets: Record<string, string> = {};
    for (const secret of rawSecrets) {
      if (!isAllowedProjectSecretName(secret.name)) {
        throw new BuildConfigurationError(
          `Project environment variable "${secret.name}" uses a reserved name and cannot be injected into builds.`,
        );
      }

      try {
        projectSecrets[secret.name] = decryptProjectSecret(
          secret.valueCiphertext,
          projectId,
          secret.name,
        );
      } catch (decryptErr) {
        logger.error(
          { err: decryptErr, deploymentId, projectId, secretName: secret.name },
          'Failed to decrypt secret for deployment build',
        );
        throw new BuildConfigurationError(
          `Project environment secret "${secret.name}" could not be decrypted. Re-save it in project settings and trigger a new deployment.`,
        );
      }
    }

    redactedSecretValues = normalizeRedactedSecretValues(Object.values(projectSecrets));
    logs?.setRedactedValues(redactedSecretValues);

    logs?.append('system', 'Running build and validating output artifacts.');
    const result = await buildProjectArtifacts(
      {
        deploymentId,
        processingToken,
        repositoryRoot,
        installCommand: buildSettings.installCommand,
        buildCommand: buildSettings.buildCommand,
        outputDirectory: buildSettings.outputDirectory,
        publicBuildVariables: buildSettings.publicBuildVariables,
        projectSecrets,
        onLog: (stream, text) => {
          logs?.append(stream, text);
        },
      },
      path.join(workspace, 'artifacts.tar'),
    );

    logger.info(
      {
        deploymentId,
        projectId,
        commitSha,
        archiveBytes: result.archiveBytes,
        fileCount: result.files.length,
        totalFileBytes: result.files.reduce((total, file) => total + file.size, 0),
      },
      'Deployment build and artifact validation completed',
    );
    logs?.append('system', 'Uploading validated artifacts.');
    const published = await publishArtifacts({
      projectId,
      deploymentId,
      processingToken,
      archivePath: result.archivePath,
      files: result.files,
    });
    logs?.append(
      'system',
      'Artifacts uploaded. Finalizing deployment; public routing follows separately.',
    );

    await logs?.close();
    logger.info({ deploymentId, ...published }, 'Deployment artifacts uploaded');

    await finalizeDeployment({
      deploymentId,
      projectId,
      processingToken,
      published,
      renewQueueLock: () => job.extendLock(queueToken, DEPLOYMENT_LOCK_DURATION_MS),
    });
  } catch (error) {
    const configurationFailure = error instanceof BuildConfigurationError;
    const accountSuspended = error instanceof DeploymentAccountSuspendedError;
    const unrecoverable = error instanceof UnrecoverableError;

    const maxAttempts = job.opts.attempts ?? 1;
    const attemptsExhausted = job.attemptsMade + 1 >= maxAttempts;

    const terminal = configurationFailure || accountSuspended || unrecoverable || attemptsExhausted;

    const failureMessage = redactSecretValues(
      configurationFailure || accountSuspended ? error.message : getDeploymentFailureReason(error),
      redactedSecretValues,
    );

    const retryMessage = accountSuspended
      ? 'Automatic retries were stopped. Request a new deployment after account access is restored.'
      : configurationFailure
        ? 'Fix the repository or build settings, then request a new deployment. Automatic retries were stopped.'
        : unrecoverable
          ? 'This failure cannot be retried automatically.'
          : attemptsExhausted
            ? 'No build attempts remain.'
            : 'Another build attempt will be queued.';
    logs?.append('system', `${failureMessage} ${retryMessage}`);

    await logs?.close();

    const released = await prisma.deployment.updateMany({
      where: {
        id: deploymentId,
        projectId,
        status: 'BUILDING',
        processingToken,
      },
      data: {
        status: terminal ? 'FAILED' : 'QUEUED',
        failureReason: terminal ? failureMessage.slice(0, 255) : null,
        buildFinishedAt: terminal ? new Date() : null,
        processingToken: null,
        processingStartedAt: null,
      },
    });

    if (released.count !== 1) {
      throw new Error('Could not release deployment: processing ownership was lost');
    }

    // Stop queue retries only after the ownership-guarded database update.
    if (configurationFailure || accountSuspended) {
      throw new UnrecoverableError(failureMessage);
    }

    throw error;
  } finally {
    try {
      await logs?.close();
    } finally {
      if (workspace) {
        await rm(workspace, {
          recursive: true,
          force: true,
        }).catch((cleanupError: unknown) => {
          logger.error({ err: cleanupError, deploymentId }, 'Failed to clean deployment workspace');
        });
      }
    }
  }
}

const worker = new Worker<DeploymentJobData>(DEPLOYMENT_QUEUE_NAME, processDeploymentJob, {
  connection: redisConnection,
  concurrency: 2,
  lockDuration: DEPLOYMENT_LOCK_DURATION_MS,
  stalledInterval: 30_000,
  maxStalledCount: 2,
});

worker.on('completed', (job) => {
  logger.info({ jobId: job.id }, 'Deployment job completed');
  recordSystemLog({
    level: 'info',
    source: 'worker',
    message: `Deployment job ${job.id} completed successfully.`,
    details: { jobId: job.id, data: job.data },
  });
});

worker.on('failed', (job, error) => {
  logger.error({ err: error, jobId: job?.id ?? 'unknown' }, 'Deployment job failed');
  recordSystemLog({
    level: 'error',
    source: 'worker',
    message: `Deployment job ${job?.id ?? 'unknown'} failed: ${error.message}`,
    details: { jobId: job?.id, error: error.message },
  });
});

worker.on('error', (error) => {
  logger.error({ err: error }, 'Deployment worker error');
});
worker.on('stalled', (jobId) => {
  logger.warn({ jobId }, 'Deployment queue job stalled; recovery was scheduled');
});
let shuttingDown = false;
const heartbeat = startWorkerHeartbeat(
  'deployment',
  () =>
    !shuttingDown && redisConnection.status === 'ready' && worker.isRunning() && !worker.isPaused(),
);

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.info({ signal }, 'Stopping deployment worker...');

  const timeout = setTimeout(() => {
    logger.error('Deployment worker shutdown timed out.');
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
      logger.error({ err: error, resource }, 'Deployment worker shutdown resource cleanup failed');
    }
  }

  await attempt('heartbeat', () => heartbeat.stop());

  // Stop taking jobs and wait for active jobs before closing dependencies.
  await attempt('worker', () => worker.close());

  await attempt('Redis quit', () => redisConnection.quit());
  await attempt('Redis disconnect', () => redisConnection.disconnect());
  await attempt('database', () => prisma.$disconnect());
  await attempt('R2', () => r2.destroy());

  clearTimeout(timeout);
  process.exit(failed ? 1 : 0);
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

logger.info({ queue: DEPLOYMENT_QUEUE_NAME }, 'Deployment worker listening');
