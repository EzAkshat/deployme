-- DropForeignKey
ALTER TABLE "ProjectShare" DROP CONSTRAINT IF EXISTS "ProjectShare_grantedByUserId_fkey";

-- DropForeignKey
ALTER TABLE "ProjectShare" DROP CONSTRAINT IF EXISTS "ProjectShare_projectId_fkey";

-- DropForeignKey
ALTER TABLE "ProjectShare" DROP CONSTRAINT IF EXISTS "ProjectShare_userId_fkey";

-- DropTable
DROP TABLE IF EXISTS "ProjectShare";

-- CreateIndex
CREATE INDEX "Deployment_projectId_status_publishedAt_idx" ON "Deployment"("projectId", "status", "publishedAt");
