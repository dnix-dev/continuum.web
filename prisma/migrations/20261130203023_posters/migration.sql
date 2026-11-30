-- AlterTable
ALTER TABLE "LibraryItem" ADD COLUMN     "posterUrl" VARCHAR(500);

-- CreateTable
CREATE TABLE "ItemPoster" (
    "itemId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ItemPoster_pkey" PRIMARY KEY ("itemId")
);

-- AddForeignKey
ALTER TABLE "ItemPoster" ADD CONSTRAINT "ItemPoster_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "LibraryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

