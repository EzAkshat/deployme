import { prisma } from '../config/database.js';
import type { TeamRole } from '../generated/prisma/client.js';

export type ProjectPermission = 'VIEW' | 'DEPLOY' | 'MANAGE';

export interface ProjectPermissions {
  canView: boolean;
  canDeploy: boolean;
  canManage: boolean;
  canManageSharing: boolean;
}

export class ProjectAuthorizationError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ProjectAuthorizationError';
  }
}

/**
 * Derives project permissions purely from a user's TeamMembership role.
 * Per-project sharing (ProjectShare) is retired in favor of team-only collaboration.
 */
export function deriveTeamProjectPermissions(role: TeamRole): ProjectPermissions {
  const isManager = role === 'OWNER' || role === 'MANAGER';

  return {
    canView: true,
    canDeploy: isManager,
    canManage: isManager,
    canManageSharing: false,
  };
}

export async function getProjectPermissions(
  userId: number,
  projectId: string,
): Promise<ProjectPermissions> {
  const denied: ProjectPermissions = {
    canView: false,
    canDeploy: false,
    canManage: false,
    canManageSharing: false,
  };

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      archivedAt: true,
      ownerUserId: true,
      teamId: true,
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

  if (!project || project.archivedAt !== null) {
    return denied;
  }

  const account = await prisma.user.findUnique({
    where: { id: userId },
    select: { suspendedAt: true },
  });

  if (!account || account.suspendedAt !== null) {
    return denied;
  }

  if (project.ownerUserId !== null) {
    if (project.teamId !== null || project.ownerUserId !== userId) {
      return denied;
    }

    return {
      canView: true,
      canDeploy: true,
      canManage: true,
      canManageSharing: false,
    };
  }

  if (project.teamId === null) {
    return denied;
  }

  const membership = project.team?.memberships[0];

  if (!membership) {
    return denied;
  }

  return deriveTeamProjectPermissions(membership.role);
}

async function hasProjectPermission(
  userId: number,
  projectId: string,
  permission: ProjectPermission,
): Promise<boolean> {
  const permissions = await getProjectPermissions(userId, projectId);

  switch (permission) {
    case 'VIEW':
      return permissions.canView;
    case 'DEPLOY':
      return permissions.canDeploy;
    case 'MANAGE':
      return permissions.canManage;
    default:
      return false;
  }
}

export async function canViewProject(userId: number, projectId: string): Promise<boolean> {
  return hasProjectPermission(userId, projectId, 'VIEW');
}

export async function canDeployToProject(userId: number, projectId: string): Promise<boolean> {
  return hasProjectPermission(userId, projectId, 'DEPLOY');
}

export async function canManageProject(userId: number, projectId: string): Promise<boolean> {
  return hasProjectPermission(userId, projectId, 'MANAGE');
}

export async function requireProjectPermission(
  userId: number,
  projectId: string,
  permission: ProjectPermission,
): Promise<void> {
  const allowed = await hasProjectPermission(userId, projectId, permission);

  if (!allowed) {
    throw new ProjectAuthorizationError(
      'PROJECT_ACCESS_DENIED',
      'The project was not found or you do not have permission to perform this action.',
    );
  }
}
