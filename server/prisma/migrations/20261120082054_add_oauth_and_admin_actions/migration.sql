-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PlatformAdminAuditAction" ADD VALUE 'PROJECT_ARCHIVED_BY_ADMIN';
ALTER TYPE "PlatformAdminAuditAction" ADD VALUE 'PROJECT_RESTORED_BY_ADMIN';
ALTER TYPE "PlatformAdminAuditAction" ADD VALUE 'DEPLOYMENT_CANCELLED_BY_ADMIN';

-- AlterTable
ALTER TABLE "PlatformAdminAudit" ADD COLUMN     "details" JSONB,
ADD COLUMN     "projectId" VARCHAR(128),
ALTER COLUMN "previousRole" DROP NOT NULL,
ALTER COLUMN "nextRole" DROP NOT NULL;

-- CreateTable
CREATE TABLE "GitLabConnection" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "gitlabUserId" BIGINT NOT NULL,
    "gitlabUsername" VARCHAR(255) NOT NULL,
    "accessTokenEncrypted" TEXT NOT NULL,
    "refreshTokenEncrypted" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitLabConnection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OAuthLoginChallenge" (
    "id" TEXT NOT NULL,
    "provider" VARCHAR(50) NOT NULL,
    "stateHash" TEXT NOT NULL,
    "targetHost" VARCHAR(20) NOT NULL DEFAULT 'app',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OAuthLoginChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GitLabConnection_userId_key" ON "GitLabConnection"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "GitLabConnection_gitlabUserId_key" ON "GitLabConnection"("gitlabUserId");

-- CreateIndex
CREATE UNIQUE INDEX "OAuthLoginChallenge_stateHash_key" ON "OAuthLoginChallenge"("stateHash");

-- CreateIndex
CREATE INDEX "OAuthLoginChallenge_stateHash_idx" ON "OAuthLoginChallenge"("stateHash");

-- CreateIndex
CREATE INDEX "OAuthLoginChallenge_expiresAt_idx" ON "OAuthLoginChallenge"("expiresAt");

-- CreateIndex
CREATE INDEX "PlatformAdminAudit_projectId_createdAt_idx" ON "PlatformAdminAudit"("projectId", "createdAt");

-- AddForeignKey
ALTER TABLE "GitLabConnection" ADD CONSTRAINT "GitLabConnection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
