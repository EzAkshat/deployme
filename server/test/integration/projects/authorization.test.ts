import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, it, type TestContext } from 'node:test';

import { prisma } from '../../../src/config/database.js';
import {
  canViewProject,
  canDeployToProject,
  canManageProject,
  requireProjectPermission,
  ProjectAuthorizationError,
} from '../../../src/services/project-authorization.js';
import { removeTeamMember, leaveTeam } from '../../../src/services/teams.js';
import { useTestData } from '../../support/test-data.js';

describe('team-only project authorization and membership cleanup', () => {
  const data = useTestData();

  async function permissions(userId: number, projectId: string) {
    const [view, deploy, manage] = await Promise.all([
      canViewProject(userId, projectId),
      canDeployToProject(userId, projectId),
      canManageProject(userId, projectId),
    ]);

    return { view, deploy, manage };
  }

  const denied = { view: false, deploy: false, manage: false };
  const fullAccess = { view: true, deploy: true, manage: true };
  const memberAccess = { view: true, deploy: false, manage: false };

  async function fixture(t: TestContext) {
    const owner = await data.createUser({ prefix: 'permission_owner' });
    const member = await data.createUser({ prefix: 'permission_member' });
    const manager = await data.createUser({ prefix: 'permission_manager' });
    const outsider = await data.createUser({ prefix: 'permission_outsider' });

    const team = await prisma.team.create({
      data: {
        name: 'Authorization test team',
        slug: `auth-team-${randomUUID()}`,
      },
    });

    data.trackTeam(team.id);

    await prisma.teamMembership.createMany({
      data: [
        { teamId: team.id, userId: owner.id, role: 'OWNER' },
        { teamId: team.id, userId: member.id, role: 'MEMBER' },
        { teamId: team.id, userId: manager.id, role: 'MANAGER' },
      ],
    });

    const projectIds: string[] = [];

    // Per-test cleanup runs before useTestData removes teams and users.
    t.after(async () => {
      if (projectIds.length === 0) return;

      await prisma.project.deleteMany({
        where: { id: { in: projectIds } },
      });
    });

    async function createProject(personal = false) {
      const project = await prisma.project.create({
        data: {
          name: 'Authorization test project',
          slug: `auth-project-${randomUUID()}`,
          teamId: personal ? null : team.id,
          ownerUserId: personal ? owner.id : null,
          rootDirectory: '.',
          installCommand: '',
          buildCommand: '',
          outputDirectory: '.',
          spaFallback: false,
        },
      });

      projectIds.push(project.id);
      return project;
    }

    const project = await createProject();

    return { owner, member, manager, outsider, team, project, createProject };
  }

  it('derives owner, manager, and member permissions directly from team membership', async (t) => {
    const f = await fixture(t);

    assert.deepEqual(await permissions(f.owner.id, f.project.id), fullAccess);
    assert.deepEqual(await permissions(f.manager.id, f.project.id), fullAccess);
    assert.deepEqual(await permissions(f.member.id, f.project.id), memberAccess);
    assert.deepEqual(await permissions(f.outsider.id, f.project.id), denied);

    await assert.rejects(
      () => requireProjectPermission(f.member.id, f.project.id, 'DEPLOY'),
      (error: unknown) =>
        error instanceof ProjectAuthorizationError && error.code === 'PROJECT_ACCESS_DENIED',
    );
  });

  it('revokes project permissions when a member is removed or leaves', async (t) => {
    const f = await fixture(t);

    const result = await removeTeamMember(f.team.id, f.owner.id, f.member.id);
    assert.equal(result.userId, f.member.id);
    assert.deepEqual(await permissions(f.member.id, f.project.id), denied);

    await prisma.teamMembership.create({
      data: {
        teamId: f.team.id,
        userId: f.member.id,
        role: 'MEMBER',
      },
    });
    assert.deepEqual(await permissions(f.member.id, f.project.id), memberAccess);

    await leaveTeam(f.team.id, f.member.id);
    assert.deepEqual(await permissions(f.member.id, f.project.id), denied);
  });

  it('denies all permissions on archived projects and suspended accounts', async (t) => {
    const f = await fixture(t);

    await prisma.user.update({
      where: { id: f.manager.id },
      data: { suspendedAt: new Date() },
    });
    assert.deepEqual(await permissions(f.manager.id, f.project.id), denied);

    await prisma.project.update({
      where: { id: f.project.id },
      data: { archivedAt: new Date() },
    });

    for (const user of [f.owner, f.manager, f.member]) {
      assert.deepEqual(await permissions(user.id, f.project.id), denied);
    }
  });

  it('restricts personal projects to their owner and denies missing projects', async (t) => {
    const f = await fixture(t);
    const personal = await f.createProject(true);

    assert.deepEqual(await permissions(f.owner.id, personal.id), fullAccess);

    for (const user of [f.manager, f.member, f.outsider]) {
      assert.deepEqual(await permissions(user.id, personal.id), denied);
    }

    assert.deepEqual(await permissions(f.owner.id, `missing-${randomUUID()}`), denied);

    await prisma.project.update({
      where: { id: personal.id },
      data: { archivedAt: new Date() },
    });

    assert.deepEqual(await permissions(f.owner.id, personal.id), denied);
  });
});
