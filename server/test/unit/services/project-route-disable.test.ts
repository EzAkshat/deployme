import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  disableSupersededSubdomainRoute,
  restoreProjectDeliveryRoute,
  type ProjectRouteDisableStorage,
} from '../../../src/services/project-route-disable.js';
import type { DeliveryRouteRecord } from '../../../src/services/delivery-route-storage.js';

describe('restoreProjectDeliveryRoute', () => {
  const validPrefix = 'projects/proj_1/deployments/dep_1/tok_1/';

  it('re-enables a disabled route belonging to the project with ETag CAS', async () => {
    let writtenRecord: DeliveryRouteRecord | null = null;
    let writtenEtag: string | null = 'unset';

    const storage: ProjectRouteDisableStorage = {
      loadRestorableProject: async () => ({
        archivedAt: null,
        subdomain: 'demo-app',
        spaFallback: true,
        deployments: [
          {
            id: 'dep_1',
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
            artifactPrefix: validPrefix,
          },
        ],
      }),
      readDeliveryRoute: async () => ({
        etag: '"disabled-etag-1"',
        record: {
          version: 1,
          projectId: 'proj_1',
          disabled: true,
        },
      }),
      writeDeliveryRoute: async (_subdomain, record, previousEtag) => {
        writtenRecord = record;
        writtenEtag = previousEtag;
        return true;
      },
    };

    const result = await restoreProjectDeliveryRoute('proj_1', storage);
    assert.equal(result, 'restored');
    assert.equal(writtenEtag, '"disabled-etag-1"');
    assert.deepEqual(writtenRecord, {
      version: 1,
      projectId: 'proj_1',
      deploymentId: 'dep_1',
      deploymentCreatedAt: '2026-01-01T00:00:00.000Z',
      artifactPrefix: validPrefix,
      spaFallback: true,
    });
  });

  it('refuses to restore when the project is still archived or disabled route belongs to another project', async () => {
    await assert.rejects(
      () =>
        restoreProjectDeliveryRoute('proj_1', {
          loadRestorableProject: async () => ({
            archivedAt: new Date('2026-01-01T00:00:00.000Z'),
            subdomain: 'demo-app',
            spaFallback: false,
            deployments: [],
          }),
          readDeliveryRoute: async () => null,
          writeDeliveryRoute: async () => true,
        }),
      /Refusing to restore route for an archived project/,
    );

    await assert.rejects(
      () =>
        restoreProjectDeliveryRoute('proj_1', {
          loadRestorableProject: async () => ({
            archivedAt: null,
            subdomain: 'demo-app',
            spaFallback: false,
            deployments: [
              {
                id: 'dep_1',
                createdAt: new Date('2026-01-01T00:00:00.000Z'),
                artifactPrefix: validPrefix,
              },
            ],
          }),
          readDeliveryRoute: async () => ({
            etag: '"other-etag"',
            record: {
              version: 1,
              projectId: 'other_proj',
              disabled: true,
            },
          }),
          writeDeliveryRoute: async () => true,
        }),
      /Disabled route belongs to another project/,
    );
  });

  it('returns nothing-to-restore when no READY deployment exists and unchanged when already active', async () => {
    const noDeployment = await restoreProjectDeliveryRoute('proj_1', {
      loadRestorableProject: async () => ({
        archivedAt: null,
        subdomain: 'demo-app',
        spaFallback: false,
        deployments: [],
      }),
      readDeliveryRoute: async () => null,
      writeDeliveryRoute: async () => true,
    });
    assert.equal(noDeployment, 'nothing-to-restore');

    const alreadyActive = await restoreProjectDeliveryRoute('proj_1', {
      loadRestorableProject: async () => ({
        archivedAt: null,
        subdomain: 'demo-app',
        spaFallback: false,
        deployments: [
          {
            id: 'dep_1',
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
            artifactPrefix: validPrefix,
          },
        ],
      }),
      readDeliveryRoute: async () => ({
        etag: '"active-etag"',
        record: {
          version: 1,
          projectId: 'proj_1',
          deploymentId: 'dep_1',
          deploymentCreatedAt: '2026-01-01T00:00:00.000Z',
          artifactPrefix: validPrefix,
          spaFallback: false,
        },
      }),
      writeDeliveryRoute: async () => {
        throw new Error('Should not overwrite already-active route');
      },
    });
    assert.equal(alreadyActive, 'unchanged');
  });
});

describe('disableSupersededSubdomainRoute', () => {
  it('disables an active old subdomain route owned by the same project', async () => {
    let writtenRecord: DeliveryRouteRecord | null = null;
    let writtenEtag: string | null = null;

    const result = await disableSupersededSubdomainRoute('proj_1', 'old-sub', {
      readDeliveryRoute: async () => ({
        etag: '"old-etag"',
        record: {
          version: 1,
          projectId: 'proj_1',
          deploymentId: 'dep_1',
          deploymentCreatedAt: '2026-01-01T00:00:00.000Z',
          artifactPrefix: 'projects/proj_1/deployments/dep_1/tok_1/',
          spaFallback: false,
        },
      }),
      writeDeliveryRoute: async (_subdomain, record, etag) => {
        writtenRecord = record;
        writtenEtag = etag;
        return true;
      },
    });

    assert.equal(result, 'disabled');
    assert.equal(writtenEtag, '"old-etag"');
    assert.deepEqual(writtenRecord, {
      version: 1,
      projectId: 'proj_1',
      disabled: true,
    });
  });

  it('refuses to disable an old subdomain route owned by another project', async () => {
    await assert.rejects(
      () =>
        disableSupersededSubdomainRoute('proj_1', 'other-sub', {
          readDeliveryRoute: async () => ({
            etag: '"other-etag"',
            record: {
              version: 1,
              projectId: 'proj_2',
              deploymentId: 'dep_9',
              deploymentCreatedAt: '2026-01-01T00:00:00.000Z',
              artifactPrefix: 'projects/proj_2/deployments/dep_9/tok_9/',
              spaFallback: false,
            },
          }),
          writeDeliveryRoute: async () => true,
        }),
      /belongs to another project/,
    );
  });
});
