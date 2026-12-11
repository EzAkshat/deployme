import { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/database.js';

export class UserProfileError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'UserProfileError';
  }
}

export async function getUserConnectionsSummary(userId: number) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      githubConnection: { select: { githubLogin: true } },
      googleConnection: { select: { googleEmail: true } },
    },
  });
}

export async function updateUserProfile(
  userId: number,
  currentUsername: string,
  input: { name?: string; username?: string },
) {
  if (input.username && input.username !== currentUsername) {
    const existing = await prisma.user.findFirst({
      where: {
        username: input.username,
        NOT: { id: userId },
      },
      select: { id: true },
    });

    if (existing) {
      throw new UserProfileError(409, 'This username is already taken. Please choose another.');
    }
  }

  try {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.username ? { username: input.username } : {}),
      },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        onboardingCompletedAt: true,
        platformRole: true,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new UserProfileError(409, 'This username is already taken. Please choose another.');
    }
    throw error;
  }
}

export async function completeUserOnboarding(userId: number, name: string) {
  const updated = await prisma.user.updateMany({
    where: {
      id: userId,
      onboardingCompletedAt: null,
    },
    data: {
      name,
      onboardingCompletedAt: new Date(),
    },
  });

  if (updated.count === 0) {
    throw new UserProfileError(409, 'Onboarding has already been completed.');
  }

  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      name: true,
      email: true,
      onboardingCompletedAt: true,
      platformRole: true,
    },
  });
}
