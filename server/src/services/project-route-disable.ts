import { setTimeout as delay } from 'node:timers/promises';

import { prisma } from '../config/database.js';
import { r2BucketName } from '../config/r2.js';
import { createArtifactObjectKey } from './artifact-object.js';
import {
  isDisabledDeliveryRoute,
  readDeliveryRoute,
  writeDeliveryRoute,
} from './delivery-route-storage.js';

import { normalizeProjectSubdomain } from './project-subdomain.js';

export type DisableProjectRouteResult = 'disabled' | 'unchanged' | 'no-subdomain';
export type RestoreProjectRouteResult = 'restored' | 'unchanged' | 'nothing-to-restore';

function requireRouteOwnership(record: unknown, projectId: string): void {
  if (
    typeof record !== 'object' ||
    record === null ||
    !('version' in record) ||
    record.version !== 1 ||
    !('artifactPrefix' in record) ||
    typeof record.artifactPrefix !== 'string'
  ) {
    throw new Error('Cannot disable an invalid delivery routing record');
  }

  createArtifactObjectKey(record.artifactPrefix, 'index.html');

  // Legacy route records may not contain projectId.
  if (!record.artifactPrefix.startsWith(`projects/${projectId}/deployments/`)) {
    throw new Error('Delivery route belongs to another project');
  }

  if ('projectId' in record && record.projectId !== projectId) {
    throw new Error('Delivery route project identity does not match');
  }
}

async function disableSubdomainRouteCas(
  projectId: string,
  subdomain: string,
  storage: ProjectRouteDisableStorage,
  createWhenMissing: boolean,
): Promise<DisableProjectRouteResult | 'conflict'> {
  const existing = await storage.readDeliveryRoute(subdomain);

  if (existing === null) {
    if (!createWhenMissing) {
      return 'unchanged';
    }
  } else {
    if (isDisabledDeliveryRoute(existing.record)) {
      if (existing.record.projectId !== projectId) {
        throw new Error('Disabled route belongs to another project');
      }

      return 'unchanged';
    }

    requireRouteOwnership(existing.record, projectId);
  }

  const written = await storage.writeDeliveryRoute(
    subdomain,
    {
      version: 1,
      projectId,
      disabled: true,
    },
    existing?.etag ?? null,
  );

  return written ? 'disabled' : 'conflict';
}

export async function disableArchivedProjectRoute(
  projectId: string,
  storage: ProjectRouteDisableStorage = {
    readDeliveryRoute,
    writeDeliveryRoute,
  },
): Promise<DisableProjectRouteResult> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        archivedAt: true,
        subdomain: true,
      },
    });

    if (!project) {
      throw new Error('Archived project was not found');
    }

    if (project.archivedAt === null) {
      throw new Error('Refusing to disable an active project');
    }

    if (!project.subdomain) {
      return 'no-subdomain';
    }

    const outcome = await disableSubdomainRouteCas(projectId, project.subdomain, storage, true);
    if (outcome !== 'conflict') {
      return outcome;
    }

    // A publisher changed the route. Read its new ETag and try again.
    await delay(100 * (attempt + 1));
  }

  throw new Error('Delivery route changed repeatedly; retry archival');
}

/**
 * Marks a previously assigned subdomain route as disabled after a project moves
 * to a new subdomain, only when the existing R2 record belongs to that project.
 */
export async function disableSupersededSubdomainRoute(
  projectId: string,
  oldSubdomain: string,
  storage: ProjectRouteDisableStorage = {
    readDeliveryRoute,
    writeDeliveryRoute,
  },
): Promise<DisableProjectRouteResult> {
  const normalized = normalizeProjectSubdomain(oldSubdomain);
  if (!normalized) {
    return 'no-subdomain';
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const outcome = await disableSubdomainRouteCas(projectId, normalized, storage, false);
    if (outcome !== 'conflict') {
      return outcome;
    }

    await delay(100 * (attempt + 1));
  }

  throw new Error('Old delivery route changed repeatedly; retry disabling superseded route');
}
export interface ProjectRouteDisableStorage {
  readDeliveryRoute: typeof readDeliveryRoute;
  writeDeliveryRoute: typeof writeDeliveryRoute;
  loadRestorableProject?: (projectId: string) => Promise<{
    archivedAt: Date | null;
    subdomain: string | null;
    spaFallback: boolean;
    deployments: Array<{
      id: string;
      createdAt: Date;
      artifactPrefix: string | null;
    }>;
  } | null>;
}

/**
 * Re-enables a project's disabled delivery route after the project is un-archived,
 * pointing back to the project's latest READY deployment when present.
 */
export async function restoreProjectDeliveryRoute(
  projectId: string,
  storage: ProjectRouteDisableStorage = {
    readDeliveryRoute,
    writeDeliveryRoute,
  },
): Promise<RestoreProjectRouteResult> {
  const loadProject =
    storage.loadRestorableProject ??
    ((id: string) =>
      prisma.project.findUnique({
        where: { id },
        select: {
          archivedAt: true,
          subdomain: true,
          spaFallback: true,
          deployments: {
            where: {
              status: 'READY',
              artifactBucket: r2BucketName,
              artifactPrefix: { startsWith: `projects/${id}/deployments/` },
            },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: 1,
            select: {
              id: true,
              createdAt: true,
              artifactPrefix: true,
            },
          },
        },
      }));

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const project = await loadProject(projectId);

    if (!project) {
      throw new Error('Restored project was not found');
    }

    if (project.archivedAt !== null) {
      throw new Error('Refusing to restore route for an archived project');
    }

    const latestReady = project.deployments[0];
    if (!project.subdomain || !latestReady || !latestReady.artifactPrefix) {
      return 'nothing-to-restore';
    }

    createArtifactObjectKey(latestReady.artifactPrefix, 'index.html');

    const existing = await storage.readDeliveryRoute(project.subdomain);
    if (existing !== null) {
      if (isDisabledDeliveryRoute(existing.record)) {
        if (existing.record.projectId !== projectId) {
          throw new Error('Disabled route belongs to another project');
        }
      } else {
        requireRouteOwnership(existing.record, projectId);
        return 'unchanged';
      }
    }

    const written = await storage.writeDeliveryRoute(
      project.subdomain,
      {
        version: 1,
        projectId,
        deploymentId: latestReady.id,
        deploymentCreatedAt: latestReady.createdAt.toISOString(),
        artifactPrefix: latestReady.artifactPrefix,
        spaFallback: project.spaFallback,
      },
      existing?.etag ?? null,
    );

    if (written) {
      return 'restored';
    }

    await delay(100 * (attempt + 1));
  }

  throw new Error('Delivery route changed repeatedly; retry restoration');
}
