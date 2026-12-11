import { createHash, randomBytes } from 'node:crypto';
import { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../config/database.js';
import { encryptGitHubToken } from './github-token-encryption.js';
import { logger } from '../config/logger.js';

const AUTHORIZATION_TTL_MS = 10 * 60 * 1000;

export class GitHubConnectionError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'GitHubConnectionError';
  }
}

export async function getUserGitHubConnectionSummary(userId: number) {
  return prisma.gitHubConnection.findUnique({
    where: { userId },
    select: { githubLogin: true },
  });
}

export async function createGitHubAuthorizationRequest(sessionId: string) {
  const state = randomBytes(32).toString('base64url');
  const stateHash = createHash('sha256').update(state).digest('hex');
  const now = new Date();

  const session = await prisma.session.findFirst({
    where: {
      id: sessionId,
      revokedAt: null,
      expiresAt: { gt: now },
    },
    select: { expiresAt: true },
  });

  if (!session) {
    throw new GitHubConnectionError(401, 'Authentication required.');
  }

  const expiresAt = new Date(
    Math.min(now.getTime() + AUTHORIZATION_TTL_MS, session.expiresAt.getTime()),
  );

  await prisma.gitHubAuthorizationState.create({
    data: {
      stateHash,
      sessionId,
      expiresAt,
    },
  });

  return { state, expiresAt };
}

export async function consumeGitHubAuthorizationState(
  sessionId: string,
  userId: number,
  state: string,
): Promise<boolean> {
  const now = new Date();
  const stateHash = createHash('sha256').update(state).digest('hex');

  const consumed = await prisma.gitHubAuthorizationState.updateMany({
    where: {
      stateHash,
      sessionId,
      consumedAt: null,
      expiresAt: { gt: now },
      session: {
        userId,
        revokedAt: null,
        expiresAt: { gt: now },
      },
    },
    data: { consumedAt: now },
  });

  return consumed.count === 1;
}

export async function saveUserGitHubConnection({
  sessionId,
  userId,
  githubUserId,
  githubLogin,
  accessToken,
  refreshToken,
  expiresIn,
  refreshTokenExpiresIn,
  tokenRequestedAt,
}: {
  sessionId: string;
  userId: number;
  githubUserId: bigint;
  githubLogin: string;
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  refreshTokenExpiresIn?: number;
  tokenRequestedAt: number;
}) {
  const credentials = {
    githubLogin,
    accessTokenEncrypted: encryptGitHubToken(accessToken, userId, 'access'),
    refreshTokenEncrypted: refreshToken
      ? encryptGitHubToken(refreshToken, userId, 'refresh')
      : null,
    accessTokenExpiresAt: expiresIn ? new Date(tokenRequestedAt + expiresIn * 1000) : null,
    refreshTokenExpiresAt: refreshTokenExpiresIn
      ? new Date(tokenRequestedAt + refreshTokenExpiresIn * 1000)
      : null,
  };

  try {
    return await prisma.$transaction(
      async (tx) => {
        const activeSession = await tx.session.findFirst({
          where: {
            id: sessionId,
            userId,
            revokedAt: null,
            expiresAt: { gt: new Date() },
          },
          select: { id: true },
        });

        if (!activeSession) {
          throw new GitHubConnectionError(
            401,
            'Your DeployMe session ended. Sign in and connect GitHub again.',
          );
        }

        const existing = await tx.gitHubConnection.findUnique({
          where: { userId },
          select: { githubUserId: true },
        });

        if (existing && existing.githubUserId !== githubUserId) {
          throw new GitHubConnectionError(
            409,
            'A different GitHub account is already linked to this DeployMe account.',
          );
        }

        return tx.gitHubConnection.upsert({
          where: { userId },
          create: {
            userId,
            githubUserId,
            ...credentials,
          },
          update: credentials,
          select: {
            githubLogin: true,
            createdAt: true,
            updatedAt: true,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === 'P2002' || error.code === 'P2034')
    ) {
      logger.error(
        { code: error.code, target: error.meta?.target },
        'GitHub connection database conflict',
      );
      throw new GitHubConnectionError(
        409,
        'The GitHub connection conflicted with another connection. Check the linked account and start Connect GitHub again.',
      );
    }
    throw error;
  }
}
