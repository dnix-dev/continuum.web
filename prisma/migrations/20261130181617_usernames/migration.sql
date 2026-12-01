-- AlterTable
ALTER TABLE "User" ADD COLUMN     "displayUsername" VARCHAR(30),
ADD COLUMN     "username" VARCHAR(30);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

