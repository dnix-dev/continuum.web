-- CreateTable
CREATE TABLE "GroupMembership" (
    "groupId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GroupMembership_pkey" PRIMARY KEY ("groupId","itemId")
);

-- CreateIndex
CREATE INDEX "GroupMembership_itemId_idx" ON "GroupMembership"("itemId");

-- AddForeignKey
ALTER TABLE "GroupMembership" ADD CONSTRAINT "GroupMembership_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupMembership" ADD CONSTRAINT "GroupMembership_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "LibraryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Copy each title's existing group into the new table. The old column stays until
-- the app reads only memberships.
INSERT INTO "GroupMembership" ("groupId", "itemId")
SELECT "groupId", "id"
FROM "LibraryItem"
WHERE "groupId" IS NOT NULL;
