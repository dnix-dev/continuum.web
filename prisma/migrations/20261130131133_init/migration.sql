-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('SERIES', 'MOVIE', 'COLLECTION', 'ANIME', 'MANGA', 'MANHWA', 'MANHUA', 'NOVEL', 'CUSTOM');

-- CreateEnum
CREATE TYPE "TypeAction" AS ENUM ('WATCH', 'READ', 'LISTEN', 'COMPLETE');

-- CreateEnum
CREATE TYPE "Source" AS ENUM ('TMDB', 'TVMAZE', 'OMDB', 'JIKAN', 'SAMPLE');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "image" TEXT,
    "passwordHash" TEXT,
    "themeMode" TEXT,
    "accent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CatalogTitle" (
    "id" TEXT NOT NULL,
    "source" "Source" NOT NULL,
    "externalId" TEXT NOT NULL,
    "type" "MediaType" NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER,
    "posterUrl" TEXT,
    "fetchedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogTitle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CatalogEntry" (
    "id" TEXT NOT NULL,
    "titleId" TEXT NOT NULL,
    "externalId" TEXT,
    "season" INTEGER,
    "number" DECIMAL(7,2),
    "title" TEXT NOT NULL,
    "releaseDate" DATE,
    "releaseYear" INTEGER,
    "sortKey" DOUBLE PRECISION NOT NULL,
    "removedAt" TIMESTAMP(3),

    CONSTRAINT "CatalogEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LibraryItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "catalogTitleId" TEXT,
    "type" "MediaType",
    "title" VARCHAR(120),
    "year" INTEGER,
    "customTypeId" TEXT,
    "groupId" TEXT,
    "tag" VARCHAR(40),
    "notes" VARCHAR(1000),
    "rating" INTEGER,
    "newestFirst" BOOLEAN NOT NULL DEFAULT false,
    "suggestionDismissed" BOOLEAN NOT NULL DEFAULT false,
    "progressAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LibraryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserEntry" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "catalogEntryId" TEXT,
    "watched" BOOLEAN NOT NULL DEFAULT false,
    "watchedAt" TIMESTAMP(3),
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "keepSeparate" BOOLEAN NOT NULL DEFAULT false,
    "title" VARCHAR(160),
    "sortKey" DOUBLE PRECISION,
    "season" INTEGER,
    "number" DECIMAL(7,2),
    "releaseYear" INTEGER,

    CONSTRAINT "UserEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Group" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,

    CONSTRAINT "Group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomType" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "action" "TypeAction" NOT NULL,
    "unit" VARCHAR(20) NOT NULL,

    CONSTRAINT "CustomType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "CatalogTitle_source_externalId_type_key" ON "CatalogTitle"("source", "externalId", "type");

-- CreateIndex
CREATE INDEX "CatalogEntry_titleId_sortKey_idx" ON "CatalogEntry"("titleId", "sortKey");

-- CreateIndex
CREATE UNIQUE INDEX "CatalogEntry_titleId_externalId_key" ON "CatalogEntry"("titleId", "externalId");

-- CreateIndex
CREATE INDEX "LibraryItem_userId_updatedAt_idx" ON "LibraryItem"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "LibraryItem_groupId_idx" ON "LibraryItem"("groupId");

-- CreateIndex
CREATE UNIQUE INDEX "LibraryItem_userId_catalogTitleId_key" ON "LibraryItem"("userId", "catalogTitleId");

-- CreateIndex
CREATE INDEX "UserEntry_catalogEntryId_idx" ON "UserEntry"("catalogEntryId");

-- CreateIndex
CREATE UNIQUE INDEX "UserEntry_itemId_catalogEntryId_key" ON "UserEntry"("itemId", "catalogEntryId");

-- CreateIndex
CREATE INDEX "Group_userId_idx" ON "Group"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CustomType_userId_name_key" ON "CustomType"("userId", "name");

-- AddForeignKey
ALTER TABLE "CatalogEntry" ADD CONSTRAINT "CatalogEntry_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "CatalogTitle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LibraryItem" ADD CONSTRAINT "LibraryItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LibraryItem" ADD CONSTRAINT "LibraryItem_catalogTitleId_fkey" FOREIGN KEY ("catalogTitleId") REFERENCES "CatalogTitle"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LibraryItem" ADD CONSTRAINT "LibraryItem_customTypeId_fkey" FOREIGN KEY ("customTypeId") REFERENCES "CustomType"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LibraryItem" ADD CONSTRAINT "LibraryItem_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserEntry" ADD CONSTRAINT "UserEntry_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "LibraryItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserEntry" ADD CONSTRAINT "UserEntry_catalogEntryId_fkey" FOREIGN KEY ("catalogEntryId") REFERENCES "CatalogEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Group" ADD CONSTRAINT "Group_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomType" ADD CONSTRAINT "CustomType_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Rules Prisma's schema can't express.

-- A title added by hand has no catalog to take its name and type from.
ALTER TABLE "LibraryItem" ADD CONSTRAINT "LibraryItem_own_title_is_complete"
  CHECK ("catalogTitleId" IS NOT NULL OR ("title" IS NOT NULL AND "type" IS NOT NULL));

-- A custom type must say which one.
ALTER TABLE "LibraryItem" ADD CONSTRAINT "LibraryItem_custom_type_is_named"
  CHECK ("type" IS DISTINCT FROM 'CUSTOM' OR "customTypeId" IS NOT NULL);
