-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "sourceGoneToldAt" TIMESTAMP(3),
ADD COLUMN     "updatesToldHash" VARCHAR(40);
