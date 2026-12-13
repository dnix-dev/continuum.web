-- AlterTable
ALTER TABLE "User" ADD COLUMN     "driveBackupAt" TIMESTAMP(3),
ADD COLUMN     "driveBackupError" VARCHAR(20),
ADD COLUMN     "driveBackupHash" VARCHAR(64);
