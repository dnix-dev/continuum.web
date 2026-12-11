-- The share link a group was imported from, so new titles can be checked for.
ALTER TABLE "Group" ADD COLUMN "sourceToken" TEXT;
