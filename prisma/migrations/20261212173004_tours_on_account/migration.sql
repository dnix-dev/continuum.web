-- AlterTable
ALTER TABLE "User" ADD COLUMN     "toursDone" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "DisabledTour" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DisabledTour_pkey" PRIMARY KEY ("id")
);
