-- Sharing a group: a link token (cleared to stop sharing), when it was shared,
-- and how many copies were made by importing it.
ALTER TABLE "Group" ADD COLUMN "shareToken" TEXT,
ADD COLUMN "sharedAt" TIMESTAMP(3),
ADD COLUMN "importCount" INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX "Group_shareToken_key" ON "Group"("shareToken");

-- Whether shared groups show under "Group" when adding from search.
ALTER TABLE "User" ADD COLUMN "showSharedGroups" BOOLEAN NOT NULL DEFAULT true;
