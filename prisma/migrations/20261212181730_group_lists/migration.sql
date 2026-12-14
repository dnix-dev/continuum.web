-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "kind" VARCHAR(10) NOT NULL DEFAULT 'group',
ADD COLUMN     "ranked" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "GroupMembership" ADD COLUMN     "position" INTEGER;
