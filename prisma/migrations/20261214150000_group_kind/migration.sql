-- What a shared group is: a series of related titles, or a list of picks.
CREATE TYPE "GroupKind" AS ENUM ('series', 'recommendations');

ALTER TABLE "Group" ADD COLUMN "kind" "GroupKind";

-- Groups already shared have no say yet: read as recommendations.
UPDATE "Group" SET "kind" = 'recommendations' WHERE "shareToken" IS NOT NULL;
