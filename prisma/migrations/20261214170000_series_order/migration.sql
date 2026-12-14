-- How a shared series is ordered: by release, by its story timeline, or as the
-- creator likes.
CREATE TYPE "SeriesOrder" AS ENUM ('release', 'timeline', 'custom');

ALTER TABLE "Group" ADD COLUMN "seriesOrder" "SeriesOrder";

-- Series shared before this keep the order the creator gave them.
UPDATE "Group" SET "seriesOrder" = 'custom' WHERE "kind" = 'series';
