-- CreateEnum
CREATE TYPE "ProjectSource" AS ENUM ('GITHUB', 'UPLOAD');

-- CreateEnum
CREATE TYPE "DeploymentSource" AS ENUM ('GITHUB', 'UPLOAD');

-- CreateEnum
CREATE TYPE "UploadSessionStatus" AS ENUM ('PENDING', 'UPLOADING', 'COMPLETED', 'FAILED', 'CANCELLED', 'EXPIRED');

-- AlterTable
ALTER TABLE "Deployment" ADD COLUMN     "source" "DeploymentSource" NOT NULL DEFAULT 'GITHUB';

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "source" "ProjectSource" NOT NULL DEFAULT 'GITHUB',
ALTER COLUMN "installCommand" SET DEFAULT 'npm ci';

-- CreateTable
CREATE TABLE "UploadSession" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "deploymentId" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "processingToken" TEXT NOT NULL,
    "status" "UploadSessionStatus" NOT NULL DEFAULT 'PENDING',
    "expectedFiles" INTEGER NOT NULL,
    "expectedBytes" BIGINT NOT NULL,
    "uploadedFiles" INTEGER NOT NULL DEFAULT 0,
    "uploadedBytes" BIGINT NOT NULL DEFAULT 0,
    "fileManifest" JSONB,
    "clientRootPath" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),

    CONSTRAINT "UploadSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UploadSession_deploymentId_key" ON "UploadSession"("deploymentId");

-- CreateIndex
CREATE UNIQUE INDEX "UploadSession_processingToken_key" ON "UploadSession"("processingToken");

-- CreateIndex
CREATE INDEX "UploadSession_userId_status_idx" ON "UploadSession"("userId", "status");

-- CreateIndex
CREATE INDEX "UploadSession_projectId_status_idx" ON "UploadSession"("projectId", "status");

-- CreateIndex
CREATE INDEX "UploadSession_status_expiresAt_idx" ON "UploadSession"("status", "expiresAt");

-- AddForeignKey
ALTER TABLE "UploadSession" ADD CONSTRAINT "UploadSession_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UploadSession" ADD CONSTRAINT "UploadSession_deploymentId_fkey" FOREIGN KEY ("deploymentId") REFERENCES "Deployment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UploadSession" ADD CONSTRAINT "UploadSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
