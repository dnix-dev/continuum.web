-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "creatorTitleIds" TEXT[] DEFAULT ARRAY[]::TEXT[];
