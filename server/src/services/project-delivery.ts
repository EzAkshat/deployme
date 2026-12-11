import { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { r2BucketName } from '../config/r2.js';
import { readDeliveryRoute } from './delivery-route-storage.js';
import { reconcileDeploymentRoute } from './deployment-routing.js';
import { requireProjectPermission } from './project-authorization.js';
import { disableSupersededSubdomainRoute } from './project-route-disable.js';
import { normalizeProjectSubdomain } from './project-subdomain.js';
import { ProjectServiceError } from './project-errors.js';

export async function getProjectDelivery(projectId: string, subdomain: string | null) {
  const url = subdomain ? `https://${subdomain}.${env.DEPLOY_DOMAIN}` : null;

  if (!subdomain) {
    return {
      status: 'not_configured' as const,
      url: null,
      liveDeployment: null,
    };
  }

  try {
    const stored = await readDeliveryRoute(subdomain);

    if (!stored) {
      return {
        status: 'not_published' as const,
        url,
        liveDeployment: null,
      };
    }

    const record = stored.record;

    if (
      typeof record !== 'object' ||
      record === null ||
      !('version' in record) ||
      record.version !== 1 ||
      !('artifactPrefix' in record) ||
      typeof record.artifactPrefix !== 'string' ||
      ('projectId' in record && record.projectId !== projectId) ||
      ('spaFallback' in record && typeof record.spaFallback !== 'boolean')
    ) {
      throw new Error('Invalid project delivery route');
    }

    const recordDeploymentId =
      'deploymentId' in record && typeof record.deploymentId === 'string'
        ? record.deploymentId
        : undefined;

    const deployment = await prisma.deployment.findFirst({
      where: {
        ...(recordDeploymentId ? { id: recordDeploymentId } : {}),
        projectId,
        status: 'READY',
        artifactBucket: r2BucketName,
        artifactPrefix: record.artifactPrefix,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        commitSha: true,
        createdAt: true,
        artifactFileCount: true,
        artifactSizeBytes: true,
      },
    });

    if (
      !deployment ||
      !record.artifactPrefix.startsWith(`projects/${projectId}/deployments/`) ||
      (recordDeploymentId !== undefined && recordDeploymentId !== deployment.id)
    ) {
      throw new Error('Delivery route does not match this project deployment');
    }

    return {
      status: 'published' as const,
      url,
      liveDeployment: deployment,
    };
  } catch (error) {
    // A failed lookup must not make the dashboard claim the site is offline.
    logger.warn({ err: error, projectId }, 'Could not determine project delivery status');

    return {
      status: 'unknown' as const,
      url,
      liveDeployment: null,
    };
  }
}

export async function checkSubdomainAvailability(rawSubdomain: string) {
  const clean = rawSubdomain.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 63);
  const subdomain = clean ? normalizeProjectSubdomain(clean) ?? clean : '';

  if (!subdomain) {
    throw new ProjectServiceError('INVALID_SUBDOMAIN', 'Please provide a subdomain to check.');
  }

  const existing = await prisma.project.findFirst({
    where: {
      OR: [{ subdomain }, { slug: subdomain }],
    },
    select: { id: true },
  });

  if (!existing && normalizeProjectSubdomain(subdomain) !== null) {
    return { available: true as const, subdomain };
  }

  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const suggestion = `${subdomain.slice(0, 58)}-${randomSuffix}`;

  return {
    available: false as const,
    subdomain,
    suggestion,
    message:
      normalizeProjectSubdomain(subdomain) === null
        ? 'This subdomain is reserved or invalid.'
        : 'This subdomain is already taken.',
  };
}

export async function updateProjectSubdomain(
  userId: number,
  projectId: string,
  rawSubdomain: string,
) {
  await requireProjectPermission(userId, projectId, 'MANAGE');

  const nextSubdomain = normalizeProjectSubdomain(rawSubdomain);
  if (!nextSubdomain) {
    throw new ProjectServiceError(
      'INVALID_SUBDOMAIN',
      'Subdomain must use 1–63 lowercase letters, numbers, or hyphens and cannot use a reserved name.',
    );
  }

  let txResult: {
    projectId: string;
    subdomain: string;
    previousSubdomain: string | null;
    latestReadyDeploymentId: string | null;
    unchanged: boolean;
  };

  try {
    txResult = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT "id"
        FROM "Project"
        WHERE "id" = ${projectId}
        FOR UPDATE
      `;

      const project = await tx.project.findUnique({
        where: { id: projectId },
        select: {
          id: true,
          subdomain: true,
          archivedAt: true,
        },
      });

      if (!project || project.archivedAt !== null) {
        throw new ProjectServiceError(
          'PROJECT_ARCHIVED',
          'Archived projects cannot change subdomains.',
        );
      }

      if (project.subdomain === nextSubdomain) {
        return {
          projectId: project.id,
          subdomain: nextSubdomain,
          previousSubdomain: project.subdomain,
          latestReadyDeploymentId: null,
          unchanged: true,
        };
      }

      const conflict = await tx.project.findFirst({
        where: {
          subdomain: nextSubdomain,
          id: { not: projectId },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new ProjectServiceError(
          'SUBDOMAIN_TAKEN',
          `Subdomain "${nextSubdomain}" is already in use by another project.`,
        );
      }

      await tx.project.update({
        where: { id: projectId },
        data: { subdomain: nextSubdomain },
      });

      const latestReady = await tx.deployment.findFirst({
        where: {
          projectId,
          status: 'READY',
          artifactBucket: r2BucketName,
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        select: { id: true },
      });

      if (latestReady) {
        await tx.deploymentOutbox.create({
          data: {
            deploymentId: latestReady.id,
            eventType: 'DEPLOYMENT_ROUTING_REQUESTED',
            payload: { deploymentId: latestReady.id, projectId },
          },
        });
      }

      return {
        projectId: project.id,
        subdomain: nextSubdomain,
        previousSubdomain: project.subdomain,
        latestReadyDeploymentId: latestReady?.id ?? null,
        unchanged: false,
      };
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ProjectServiceError(
        'SUBDOMAIN_TAKEN',
        `Subdomain "${nextSubdomain}" is already in use by another project.`,
      );
    }
    throw error;
  }

  if (!txResult.unchanged) {
    if (txResult.previousSubdomain && txResult.previousSubdomain !== txResult.subdomain) {
      try {
        await disableSupersededSubdomainRoute(projectId, txResult.previousSubdomain);
      } catch (error) {
        logger.warn(
          { err: error, projectId, previousSubdomain: txResult.previousSubdomain },
          'Failed to disable superseded delivery route cleanly after subdomain change',
        );
      }
    }

    if (txResult.latestReadyDeploymentId) {
      try {
        await reconcileDeploymentRoute(txResult.latestReadyDeploymentId, projectId);
      } catch (error) {
        logger.warn(
          { err: error, projectId, deploymentId: txResult.latestReadyDeploymentId },
          'Immediate route reconciliation failed after subdomain change; queued for outbox',
        );
      }
    }
  }

  return {
    project: {
      id: txResult.projectId,
      subdomain: txResult.subdomain,
      url: `https://${txResult.subdomain}.${env.DEPLOY_DOMAIN}`,
    },
    unchanged: txResult.unchanged,
  };
}
