-- AlterTable
ALTER TABLE "CatalogEntry" ADD COLUMN     "runtime" INTEGER;

-- AlterTable
ALTER TABLE "UserEntry" ADD COLUMN     "note" VARCHAR(1000),
ADD COLUMN     "positionMinutes" INTEGER,
ADD COLUMN     "runtime" INTEGER;
