import { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/database.js';
import { logger } from '../config/logger.js';
import { ProjectAuthorizationError } from './project-authorization.js';
import { restoreProjectDeliveryRoute } from './project-route-disable.js';

async function lockProjectForArchiveAction(
  tx: Prisma.TransactionClient,
  userId: number,
  projectId: string,
  actionVerb: 'archive' | 'restore',
) {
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
      ownerUserId: true,
      archivedAt: true,
      subdomain: true,
      team: {
        select: {
          memberships: {
            where: { userId },
            select: { role: true },
          },
        },
      },
    },
  });

  const membership = project?.team?.memberships[0];

  const allowed =
    project !== null &&
    (project.ownerUserId !== null
      ? project.ownerUserId === userId
      : membership !== undefined &&
        (membership.role === 'OWNER' || membership.role === 'MANAGER'));

  if (!project || !allowed) {
    throw new ProjectAuthorizationError(
      'PROJECT_ACCESS_DENIED',
      `The project was not found or you do not have permission to ${actionVerb} it.`,
    );
  }

  return project;
}

export async function archiveProject(userId: number, projectId: string) {
  return prisma.$transaction(async (tx) => {
    const project = await lockProjectForArchiveAction(tx, userId, projectId, 'archive');

    const alreadyArchived = project.archivedAt !== null;
    const archivedAt = project.archivedAt ?? new Date();

    if (!alreadyArchived) {
      await tx.project.update({
        where: { id: projectId },
        data: { archivedAt },
      });
    }

    // The unique projectId makes repeated archive requests idempotent.
    const event = await tx.projectArchiveOutbox.upsert({
      where: { projectId },
      create: { projectId },
      update: {},
      select: { processedAt: true },
    });

    return {
      project: {
        id: project.id,
        subdomain: project.subdomain,
        archivedAt,
      },
      alreadyArchived,
      deliveryDisableStatus:
        event.processedAt === null ? ('pending' as const) : ('completed' as const),
    };
  });
}

export async function restoreProject(userId: number, projectId: string) {
  const outcome = await prisma.$transaction(async (tx) => {
    const project = await lockProjectForArchiveAction(tx, userId, projectId, 'restore');

    const alreadyActive = project.archivedAt === null;

    if (!alreadyActive) {
      await tx.project.update({
        where: { id: projectId },
        data: { archivedAt: null },
      });
    }

    await tx.projectArchiveOutbox.deleteMany({
      where: {
        projectId,
        processedAt: null,
      },
    });

    return {
      project: {
        id: project.id,
        subdomain: project.subdomain,
        archivedAt: null,
      },
      alreadyActive,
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

  return outcome;
}
