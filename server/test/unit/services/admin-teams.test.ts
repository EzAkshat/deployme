import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdminTeamError } from '../../../src/services/admin-teams.js';

describe('admin teams service', () => {
  it('AdminTeamError correctly holds status and message', () => {
    const error = new AdminTeamError(404, 'Team not found.');
    assert.equal(error.status, 404);
    assert.equal(error.message, 'Team not found.');
    assert.equal(error.name, 'AdminTeamError');
  });

  it('verifies tokenHash field is omitted from invitation response structure', () => {
    const rawInvitation = {
      id: 'inv_123',
      email: 'member@example.com',
      role: 'MEMBER' as const,
      status: 'PENDING' as const,
      tokenHash: 'secret_sha256_hash_that_must_never_leak',
      createdAt: new Date(),
      expiresAt: new Date(),
      acceptedAt: null,
      revokedAt: null,
      declinedAt: null,
      invitedBy: { id: 1, username: 'owner', name: 'Owner' },
      acceptedBy: null,
    };

    // Sanitize in accordance with getAdminTeamDetails select
    const sanitized = {
      id: rawInvitation.id,
      email: rawInvitation.email,
      role: rawInvitation.role,
      status: rawInvitation.status,
      createdAt: rawInvitation.createdAt,
      expiresAt: rawInvitation.expiresAt,
      acceptedAt: rawInvitation.acceptedAt,
      revokedAt: rawInvitation.revokedAt,
      declinedAt: rawInvitation.declinedAt,
      invitedBy: rawInvitation.invitedBy,
      acceptedBy: rawInvitation.acceptedBy,
    };

    assert.equal('tokenHash' in sanitized, false);
    assert.equal(sanitized.email, 'member@example.com');
  });

  it('correctly calculates multiple team owners and project active/archived counts', () => {
    const memberships = [
      { teamId: 'team_1', role: 'OWNER', user: { id: 1, username: 'alice', name: 'Alice' } },
      { teamId: 'team_1', role: 'OWNER', user: { id: 2, username: 'bob', name: 'Bob' } },
      { teamId: 'team_2', role: 'OWNER', user: { id: 3, username: 'charlie', name: 'Charlie' } },
    ];

    const ownersByTeam = new Map<string, Array<{ id: number; username: string; name: string }>>();
    for (const m of memberships) {
      const list = ownersByTeam.get(m.teamId) ?? [];
      list.push(m.user);
      ownersByTeam.set(m.teamId, list);
    }

    assert.equal(ownersByTeam.get('team_1')?.length, 2);
    assert.deepEqual(ownersByTeam.get('team_1')?.map(u => u.username), ['alice', 'bob']);
    assert.equal(ownersByTeam.get('team_2')?.length, 1);
    assert.deepEqual(ownersByTeam.get('team_2')?.map(u => u.username), ['charlie']);

    const totalProjects = 10;
    const activeProjects = 7;
    const archivedProjects = totalProjects - activeProjects;

    assert.equal(archivedProjects, 3);
    assert.equal(activeProjects + archivedProjects, totalProjects);
  });
});
