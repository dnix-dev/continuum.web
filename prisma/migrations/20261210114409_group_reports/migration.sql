-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "hiddenByModerator" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "sharingBlocked" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "GroupReport" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "reason" VARCHAR(20) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GroupReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GroupReport_reporterId_idx" ON "GroupReport"("reporterId");

-- CreateIndex
CREATE UNIQUE INDEX "GroupReport_groupId_reporterId_key" ON "GroupReport"("groupId", "reporterId");

-- AddForeignKey
ALTER TABLE "GroupReport" ADD CONSTRAINT "GroupReport_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupReport" ADD CONSTRAINT "GroupReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
