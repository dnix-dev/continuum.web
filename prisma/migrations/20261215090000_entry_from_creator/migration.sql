-- Chapters, episodes and films copied from the creator of a shared group, so a
-- follower can be told when the creator takes one out. Entries copied before
-- this are not marked, so their removal is not told.
ALTER TABLE "UserEntry" ADD COLUMN "fromCreator" BOOLEAN NOT NULL DEFAULT false;
