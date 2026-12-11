-- AlterTable
ALTER TABLE "UserEntry" ADD COLUMN     "tag" VARCHAR(40);

-- Collections' own tags move to their films, so they are cleared.
UPDATE "LibraryItem"
SET "tag" = NULL
WHERE "type" = 'COLLECTION'
   OR "catalogTitleId" IN (SELECT "id" FROM "CatalogTitle" WHERE "type" = 'COLLECTION');
