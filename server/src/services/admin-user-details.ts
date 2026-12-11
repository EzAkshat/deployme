import { prisma } from '../config/database.js';

export class AdminUserDetailsError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AdminUserDetailsError';
  }
}

export async function getAdminUserDetails(userId: number) {
  return prisma.$transaction(
    async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          platformRole: true,
          createdAt: true,
          onboardingCompletedAt: true,
          suspendedAt: true,
          accountStateVersion: true,
          personalProjects: {
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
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
          },
          teamMemberships: {
            orderBy: [{ joinedAt: 'desc' }, { id: 'desc' }],
            select: {
              id: true,
              role: true,
              joinedAt: true,
              team: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  createdAt: true,
                },
              },
            },
          },
        },
      });

      if (!user) {
        throw new AdminUserDetailsError(404, 'User not found.');
      }

      return {
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          platformRole: user.platformRole,
          createdAt: user.createdAt,
          onboardingCompletedAt: user.onboardingCompletedAt,
          suspendedAt: user.suspendedAt,
          accountStateVersion: user.accountStateVersion,
        },
        personalProjects: user.personalProjects.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          subdomain: p.subdomain,
          archivedAt: p.archivedAt,
          createdAt: p.createdAt,
          latestDeployment: p.deployments[0] ?? null,
        })),
        teamMemberships: user.teamMemberships.map((m) => ({
          id: m.id,
          role: m.role,
          joinedAt: m.joinedAt,
          team: m.team,
        })),
      };
    },
    {
      isolationLevel: 'RepeatableRead',
    },
  );
}
