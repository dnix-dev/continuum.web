-- AlterEnum
ALTER TYPE "Source" ADD VALUE 'MANGAUPDATES';

-- AlterTable
ALTER TABLE "LibraryItem" ADD COLUMN     "chapterLimit" INTEGER,
ADD COLUMN     "chapterLimitOf" INTEGER;
