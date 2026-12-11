import { prisma } from '../config/database.js';
import { docker } from '../config/docker.js';
import { logger } from '../config/logger.js';
import { PlatformRole, PlatformAdminAuditAction } from '../generated/prisma/client.js';
import { restoreProjectDeliveryRoute } from './project-route-disable.js';

export class AdminProjectActionError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AdminProjectActionError';
  }
}

export async function adminArchiveProject({
  actorUserId,
  actorPlatformRole,
  projectId,
  reason,
}: {
  actorUserId: number;
  actorPlatformRole: PlatformRole;
  projectId: string;
  reason: string;
}) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id" FROM "Project" WHERE "id" = ${projectId} FOR UPDATE
    `;

    const project = await tx.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        name: true,
        slug: true,
        subdomain: true,
        archivedAt: true,
        ownerUserId: true,
        teamId: true,
      },
    });

    if (!project) {
      throw new AdminProjectActionError(404, 'Project not found.');
    }

    const alreadyArchived = project.archivedAt !== null;
    const archivedAt = project.archivedAt ?? new Date();

    if (!alreadyArchived) {
      await tx.project.update({
        where: { id: projectId },
        data: { archivedAt },
      });

      await tx.projectArchiveOutbox.upsert({
        where: { projectId },
        create: { projectId },
        update: {},
      });
    }

    await tx.platformAdminAudit.create({
      data: {
        actorUserId,
        targetUserId: project.ownerUserId || actorUserId,
        actorPlatformRole,
        action: PlatformAdminAuditAction.PROJECT_ARCHIVED_BY_ADMIN,
        reason,
        projectId,
        details: {
          projectName: project.name,
          slug: project.slug,
          subdomain: project.subdomain,
        },
      },
    });

    return {
      project: {
        id: project.id,
        name: project.name,
        archivedAt,
      },
      alreadyArchived,
    };
  });
}

export async function adminRestoreProject({
  actorUserId,
  actorPlatformRole,
  projectId,
  reason,
}: {
  actorUserId: number;
  actorPlatformRole: PlatformRole;
  projectId: string;
  reason: string;
}) {
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id" FROM "Project" WHERE "id" = ${projectId} FOR UPDATE
    `;

    const project = await tx.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        name: true,
        slug: true,
        subdomain: true,
        archivedAt: true,
        ownerUserId: true,
      },
    });

    if (!project) {
      throw new AdminProjectActionError(404, 'Project not found.');
    }

    if (project.archivedAt !== null) {
      await tx.project.update({
        where: { id: projectId },
        data: { archivedAt: null },
      });
    }

    // Drop any unprocessed archive outbox item so an un-archived project is not re-disabled.
    await tx.projectArchiveOutbox.deleteMany({
      where: {
        projectId,
        processedAt: null,
      },
    });

    await tx.platformAdminAudit.create({
      data: {
        actorUserId,
        targetUserId: project.ownerUserId || actorUserId,
        actorPlatformRole,
        action: PlatformAdminAuditAction.PROJECT_RESTORED_BY_ADMIN,
        reason,
        projectId,
        details: {
          projectName: project.name,
          slug: project.slug,
          subdomain: project.subdomain,
        },
      },
    });

    return {
      project: {
        id: project.id,
        name: project.name,
        archivedAt: null,
      },
    };
  });

  try {
    await restoreProjectDeliveryRoute(projectId);
  } catch (error) {
    logger.warn(
      { err: error, projectId },
      'Restored project in database, but automatic delivery route reactivation failed',
    );
  }

  return result;
}

async function stopDeploymentBuildContainersBestEffort(deploymentId: string): Promise<void> {
  try {
    const containers = await docker.listContainers({
      all: true,
      filters: JSON.stringify({
        label: ['deployme.kind=build', `deployme.deployment-id=${deploymentId}`],
      }),
    });

    for (const container of containers) {
      try {
        await docker.getContainer(container.Id).remove({ force: true, v: true });
      } catch (error) {
        logger.warn(
          { err: error, deploymentId, containerId: container.Id },
          'Failed to force-remove cancelled deployment build container',
        );
      }
    }
  } catch (error) {
    logger.warn(
      { err: error, deploymentId },
      'Docker daemon unavailable while cleaning up cancelled deployment container',
    );
  }
}

export async function adminCancelDeployment({
  actorUserId,
  actorPlatformRole,
  deploymentId,
  reason,
}: {
  actorUserId: number;
  actorPlatformRole: PlatformRole;
  deploymentId: string;
  reason: string;
}) {
  const updated = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id" FROM "Deployment" WHERE "id" = ${deploymentId} FOR UPDATE
    `;

    const deployment = await tx.deployment.findUnique({
      where: { id: deploymentId },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            ownerUserId: true,
          },
        },
      },
    });

    if (!deployment) {
      throw new AdminProjectActionError(404, 'Deployment not found.');
    }

    const cancelable = ['PENDING', 'QUEUED', 'BUILDING'].includes(deployment.status);

    if (!cancelable) {
      throw new AdminProjectActionError(
        409,
        `Cannot cancel deployment with status ${deployment.status}.`,
      );
    }

    const finishedAt = new Date();
    const updatedRow = await tx.deployment.update({
      where: { id: deploymentId },
      data: {
        status: 'CANCELLED',
        failureReason: reason.trim() || 'Cancelled by administrator.',
        processingToken: null,
        processingStartedAt: null,
        buildFinishedAt: finishedAt,
      },
    });

    await tx.platformAdminAudit.create({
      data: {
        actorUserId,
        targetUserId: deployment.project.ownerUserId || actorUserId,
        actorPlatformRole,
        action: PlatformAdminAuditAction.DEPLOYMENT_CANCELLED_BY_ADMIN,
        reason,
        projectId: deployment.projectId,
        details: {
          deploymentId,
          previousStatus: deployment.status,
        },
      },
    });

    return updatedRow;
  });

  await stopDeploymentBuildContainersBestEffort(deploymentId);

  return updated;
}
