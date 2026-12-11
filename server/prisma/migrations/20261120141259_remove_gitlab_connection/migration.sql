/*
  Warnings:

  - You are about to drop the `GitLabConnection` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "GitLabConnection" DROP CONSTRAINT "GitLabConnection_userId_fkey";

-- DropTable
DROP TABLE "GitLabConnection";
