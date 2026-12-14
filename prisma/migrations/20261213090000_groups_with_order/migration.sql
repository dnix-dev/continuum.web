-- Lists are merged into groups: any group can be put in an order and numbered.
-- A group that was a plain group shows no numbers; a list keeps its choice.
UPDATE "Group" SET "ranked" = false WHERE "kind" = 'group';

-- AlterTable
ALTER TABLE "Group" DROP COLUMN "kind",
ALTER COLUMN "ranked" SET DEFAULT false;
