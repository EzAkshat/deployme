import { prisma } from '../config/database.js';

const PAGE_SIZE = 25;

export class AdminTeamError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AdminTeamError';
  }
}

export interface ListAdminTeamsInput {
  search?: string;
  after?: string;
}

export async function listAdminTeams(input: ListAdminTeamsInput) {
  const search = input.search?.trim() ?? '';

  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.team.findMany({
        where: {
          ...(input.after ? { id: { gt: input.after } } : {}),
          ...(search
            ? {
                OR: [
                  {
                    name: {
                      contains: search,
                      mode: 'insensitive' as const,
                    },
                  },
                  {
                    slug: {
                      contains: search,
                      mode: 'insensitive' as const,
                    },
                  },
                ],
              }
            : {}),
        },
        orderBy: { id: 'asc' },
        take: PAGE_SIZE + 1,
        select: {
          id: true,
          name: true,
          slug: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              memberships: true,
              projects: true,
            },
          },
        },
      });

      const hasMore = rows.length > PAGE_SIZE;
      const page = rows.slice(0, PAGE_SIZE);
      const teamIds = page.map((team) => team.id);

      if (teamIds.length === 0) {
        return {
          teams: [],
          nextCursor: null,
        };
      }

      // Batch query 1: Owners for each team (supporting multiple owners)
      const ownerMemberships = await tx.teamMembership.findMany({
        where: {
          teamId: { in: teamIds },
          role: 'OWNER',
        },
        select: {
          teamId: true,
          user: {
            select: {
              id: true,
              username: true,
              name: true,
            },
          },
        },
        orderBy: [{ teamId: 'asc' }, { joinedAt: 'asc' }],
      });

      const ownersByTeam = new Map<
        string,
        Array<{ id: number; username: string; name: string }>
      >();
      for (const m of ownerMemberships) {
        const list = ownersByTeam.get(m.teamId) ?? [];
        list.push(m.user);
        ownersByTeam.set(m.teamId, list);
      }

      // Batch query 2: Project status breakdown (active vs archived)
      const activeProjectStats = await tx.project.groupBy({
        by: ['teamId'],
        where: {
          teamId: { in: teamIds },
          archivedAt: null,
        },
        _count: { _all: true },
      });

      const activeCountsByTeam = new Map<string, number>();
      for (const stat of activeProjectStats) {
        if (stat.teamId) {
          activeCountsByTeam.set(stat.teamId, stat._count._all);
        }
      }

      const teams = page.map((team) => {
        const totalProjects = team._count.projects;
        const activeProjects = activeCountsByTeam.get(team.id) ?? 0;
        const archivedProjects = totalProjects - activeProjects;
        const owners = ownersByTeam.get(team.id) ?? [];

        return {
          id: team.id,
          name: team.name,
          slug: team.slug,
          createdAt: team.createdAt,
          updatedAt: team.updatedAt,
          memberCount: team._count.memberships,
          projectCount: {
            total: totalProjects,
            active: activeProjects,
            archived: Math.max(0, archivedProjects),
          },
          owners,
        };
      });

      return {
        teams,
        nextCursor: hasMore ? page[page.length - 1]!.id : null,
      };
    },
    {
      isolationLevel: 'RepeatableRead',
    },
  );
}

export interface GetAdminTeamDetailsInput {
  membersAfter?: string;
  projectsAfter?: string;
  invitationsAfter?: string;
}

export async function getAdminTeamDetails(
  teamId: string,
  input: GetAdminTeamDetailsInput = {},
) {
  return prisma.$transaction(
    async (tx) => {
      const team = await tx.team.findUnique({
        where: { id: teamId },
        select: {
          id: true,
          name: true,
          slug: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              memberships: true,
              projects: true,
              invitations: true,
            },
          },
        },
      });

      if (!team) {
        throw new AdminTeamError(404, 'Team not found.');
      }

      // Active vs archived project count
      const activeProjectsCount = await tx.project.count({
        where: {
          teamId,
          archivedAt: null,
        },
      });

      // 1. Members page
      const memberRows = await tx.teamMembership.findMany({
        where: {
          teamId,
          ...(input.membersAfter ? { id: { gt: input.membersAfter } } : {}),
        },
        orderBy: { id: 'asc' },
        take: PAGE_SIZE + 1,
        select: {
          id: true,
          role: true,
          joinedAt: true,
          user: {
            select: {
              id: true,
              username: true,
              name: true,
              email: true,
              platformRole: true,
              suspendedAt: true,
            },
          },
        },
      });

      const membersHasMore = memberRows.length > PAGE_SIZE;
      const membersPage = memberRows.slice(0, PAGE_SIZE);

      // 2. Projects page
      const projectRows = await tx.project.findMany({
        where: {
          teamId,
          ...(input.projectsAfter ? { id: { gt: input.projectsAfter } } : {}),
        },
        orderBy: { id: 'asc' },
        take: PAGE_SIZE + 1,
        select: {
          id: true,
          name: true,
          slug: true,
          subdomain: true,
          archivedAt: true,
          createdAt: true,
          deployments: {
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: 1,
            select: {
              id: true,
              status: true,
              createdAt: true,
              publishedAt: true,
            },
          },
        },
      });

      const projectsHasMore = projectRows.length > PAGE_SIZE;
      const projectsPage = projectRows.slice(0, PAGE_SIZE);

      // 3. Invitations page (NEVER expose tokenHash)
      const invitationRows = await tx.teamInvitation.findMany({
        where: {
          teamId,
          ...(input.invitationsAfter
            ? { id: { gt: input.invitationsAfter } }
            : {}),
        },
        orderBy: { id: 'asc' },
        take: PAGE_SIZE + 1,
        select: {
          id: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          expiresAt: true,
          acceptedAt: true,
          revokedAt: true,
          declinedAt: true,
          invitedBy: {
            select: {
              id: true,
              username: true,
              name: true,
            },
          },
          acceptedBy: {
            select: {
              id: true,
              username: true,
              name: true,
            },
          },
        },
      });

      const invitationsHasMore = invitationRows.length > PAGE_SIZE;
      const invitationsPage = invitationRows.slice(0, PAGE_SIZE);

      const archivedProjectsCount = team._count.projects - activeProjectsCount;

      return {
        team: {
          id: team.id,
          name: team.name,
          slug: team.slug,
          createdAt: team.createdAt,
          updatedAt: team.updatedAt,
          counts: {
            members: team._count.memberships,
            projectsTotal: team._count.projects,
            projectsActive: activeProjectsCount,
            projectsArchived: Math.max(0, archivedProjectsCount),
            invitations: team._count.invitations,
          },
        },
        members: membersPage.map((m) => ({
          id: m.id,
          role: m.role,
          joinedAt: m.joinedAt,
          user: m.user,
        })),
        membersNextCursor: membersHasMore
          ? membersPage[membersPage.length - 1]!.id
          : null,
        projects: projectsPage.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          subdomain: p.subdomain,
          archivedAt: p.archivedAt,
          createdAt: p.createdAt,
          latestDeployment: p.deployments[0] ?? null,
        })),
        projectsNextCursor: projectsHasMore
          ? projectsPage[projectsPage.length - 1]!.id
          : null,
        invitations: invitationsPage,
        invitationsNextCursor: invitationsHasMore
          ? invitationsPage[invitationsPage.length - 1]!.id
          : null,
      };
    },
    {
      isolationLevel: 'RepeatableRead',
    },
  );
}
