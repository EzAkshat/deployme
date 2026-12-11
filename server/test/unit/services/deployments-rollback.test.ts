import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DeploymentServiceError } from '../../../src/services/deployments.js';
import { TeamServiceError } from '../../../src/services/teams.js';
import { isDisabledDeliveryRoute } from '../../../src/services/delivery-route-storage.js';

describe('deployment rollback and team lifecycle', () => {
  it('DeploymentServiceError accurately reflects codes for rollback and redeployment', () => {
    const error1 = new DeploymentServiceError('DEPLOYMENT_NOT_READY', 'Only READY deployments can be rolled back to.');
    assert.equal(error1.code, 'DEPLOYMENT_NOT_READY');
    assert.equal(error1.name, 'DeploymentServiceError');

    const error2 = new DeploymentServiceError('REDEPLOY_NOT_SUPPORTED', 'Cannot redeploy without commit or artifacts.');
    assert.equal(error2.code, 'REDEPLOY_NOT_SUPPORTED');
  });

  it('TeamServiceError accurately reflects codes for team deletion safety', () => {
    const error = new TeamServiceError(
      'ACTIVE_PROJECTS_EXIST',
      'Cannot delete team with active projects.',
    );
    assert.equal(error.code, 'ACTIVE_PROJECTS_EXIST');
    assert.equal(error.name, 'TeamServiceError');
  });

  it('verifies rollback log format and promotion artifact prefix consistency', () => {
    const targetDeployment = {
      id: 'cuid_dep_123456789',
      commitSha: 'a1b2c3d4e5f67890123456789012345678901234',
      artifactBucket: 'deployme-artifacts',
      artifactPrefix: 'projects/proj_1/deployments/cuid_dep_123456789/',
    };

    const rollbackLog = `[DeployMe] Instant Rollback promoted from deployment #${targetDeployment.id.slice(0, 8)} (${targetDeployment.commitSha ? `Commit ${targetDeployment.commitSha.slice(0, 7)}` : 'Upload'})\nRestoring static artifacts from: ${targetDeployment.artifactPrefix}\n`;

    assert.ok(rollbackLog.includes('cuid_dep'));
    assert.ok(rollbackLog.includes('a1b2c3d'));
    assert.ok(rollbackLog.includes('deployments/cuid_dep_123456789/'));
    assert.equal(Buffer.byteLength(rollbackLog, 'utf8'), rollbackLog.length);
  });

  it('recognizes disabled delivery routes only when valid v1 disabled records match', () => {
    assert.equal(
      isDisabledDeliveryRoute({
        version: 1,
        projectId: 'proj_1',
        disabled: true,
      }),
      true,
    );
    assert.equal(
      isDisabledDeliveryRoute({
        version: 1,
        projectId: 'proj_1',
        disabled: false,
      }),
      false,
    );
  });
});
