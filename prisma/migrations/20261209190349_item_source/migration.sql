-- AlterTable
ALTER TABLE "LibraryItem" ADD COLUMN     "sourceKey" VARCHAR(30),
ADD COLUMN     "sourceName" VARCHAR(60),
ADD COLUMN     "sourceUrl" VARCHAR(500);
