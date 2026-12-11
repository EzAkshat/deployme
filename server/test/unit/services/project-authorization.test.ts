import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { deriveTeamProjectPermissions } from '../../../src/services/project-authorization.js';

describe('team-only project authorization', () => {
  it('grants full view, deploy, and manage permissions to OWNER and MANAGER without per-project shares', () => {
    for (const role of ['OWNER', 'MANAGER'] as const) {
      assert.deepEqual(deriveTeamProjectPermissions(role), {
        canView: true,
        canDeploy: true,
        canManage: true,
        canManageSharing: false,
      });
    }
  });

  it('grants view-only permissions to MEMBER and disables per-project sharing management', () => {
    assert.deepEqual(deriveTeamProjectPermissions('MEMBER'), {
      canView: true,
      canDeploy: false,
      canManage: false,
      canManageSharing: false,
    });
  });
});
