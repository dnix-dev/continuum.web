// Saving added, edited, deleted and grouped titles.
import { buildDummyEntries, dummySearchResults } from "@/data/dummy";
import type {
  MediaType as DbType,
  TypeAction,
} from "@/generated/prisma/client";
import { buildCustomItem } from "@/lib/customMedia";
import type { LibraryOp } from "@/lib/libraryOps";
import { isCustomType, typeInfo } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";
import {
  NotAllowed,
  ownGroup,
  ownItem,
  ownItems,
  touch,
  type Tx,
} from "./context";
import type { EntryOp } from "./entryOps";
import { ITEM_INCLUDE, toMediaItem, typeOf } from "./load";
import { SPACING } from "./rows";

type TitleOp = Exclude<LibraryOp, EntryOp>;

const toDbType = (type: MediaType) =>
  (isCustomType(type) ? "CUSTOM" : type.toUpperCase()) as DbType;

/** The user's custom type of this name, made if it's new. */
async function customTypeId(tx: Tx, userId: string, type: MediaType) {
  if (!isCustomType(type)) return null;
  const { label, action, unit } = typeInfo(type);
  const record = await tx.customType.upsert({
    where: { userId_name: { userId, name: label } },
    update: {},
    create: {
      userId,
      name: label,
      unit: unit!,
      action: action.toUpperCase() as TypeAction,
    },
  });
  return record.id;
}

/** Groups and custom types exist only while a title uses them. */
async function tidy(tx: Tx, userId: string) {
  await tx.group.deleteMany({ where: { userId, items: { none: {} } } });
  await tx.customType.deleteMany({ where: { userId, items: { none: {} } } });
}

/** Shared catalog title for a sample search result, built once. */
async function catalogFor(tx: Tx, resultId: string) {
  // Step 5 replaces this with real search sources.
  const result = dummySearchResults.find((r) => r.id === resultId);
  if (!result) throw new NotAllowed("unknown search result");
  const key = {
    source: "SAMPLE" as const,
    externalId: result.id,
    type: toDbType(result.type),
  };
  const existing = await tx.catalogTitle.findUnique({
    where: { source_externalId_type: key },
  });
  if (existing) return existing;

  return tx.catalogTitle.create({
    data: {
      ...key,
      title: result.title,
      year: result.year,
      fetchedAt: new Date(),
      entries: {
        create: buildDummyEntries(result).map((entry, index) => ({
          externalId: entry.id,
          title: entry.title,
          season: entry.season,
          number: entry.number,
          releaseDate: entry.releaseDate ? new Date(entry.releaseDate) : null,
          sortKey: (index + 1) * SPACING,
        })),
      },
    },
  });
}

export async function applyTitleOp(tx: Tx, userId: string, op: TitleOp) {
  switch (op.type) {
    case "addFromSearch": {
      const catalog = await catalogFor(tx, op.resultId);
      const item = await tx.libraryItem.create({
        data: { id: op.itemId, userId, catalogTitleId: catalog.id },
        include: ITEM_INCLUDE,
      });
      return toMediaItem(item);
    }

    case "addCustom": {
      // The same builder the browser used, so ids and titles match.
      const built = buildCustomItem(op.input, op.itemId);
      await tx.libraryItem.create({
        data: {
          id: built.id,
          userId,
          type: toDbType(built.type),
          customTypeId: await customTypeId(tx, userId, built.type),
          title: built.title,
          year: built.year,
          tag: built.tag,
          notes: built.notes,
        },
      });
      await tx.userEntry.createMany({
        data: built.entries.map((entry, index) => ({
          id: entry.id,
          itemId: built.id,
          title: entry.title,
          number: entry.number,
          watched: entry.watched,
          sortKey: (index + 1) * SPACING,
        })),
      });
      return;
    }

    case "updateItem": {
      const item = await ownItem(tx, userId, op.itemId);
      await tx.libraryItem.update({
        where: { id: item.id },
        data: {
          notes: op.notes === "" ? null : op.notes,
          tag: op.tag,
          title: op.title,
          year: op.year,
          newestFirst: op.newestFirst,
          suggestionDismissed: op.suggestionDismissed,
        },
      });
      // A single movie's entry carries the movie's name.
      if (op.title !== undefined && typeOf(item) === "movie") {
        await tx.userEntry.updateMany({
          where: { itemId: item.id },
          data: { title: op.title },
        });
      }
      // Sort order and dismissals are view choices, not edits.
      const edited = [op.notes, op.tag, op.title, op.year].some(
        (value) => value !== undefined,
      );
      if (edited) await touch(tx, { id: item.id });
      return;
    }

    case "removeItems":
      await ownItems(tx, userId, op.itemIds);
      await tx.libraryItem.deleteMany({
        where: { id: { in: op.itemIds }, userId },
      });
      await tidy(tx, userId);
      return;

    case "createGroup":
      await ownItems(tx, userId, op.itemIds);
      await tx.group.create({
        data: { id: op.groupId, userId, name: op.name },
      });
      await tx.libraryItem.updateMany({
        where: { id: { in: op.itemIds }, userId },
        data: { groupId: op.groupId, updatedAt: new Date() },
      });
      await tidy(tx, userId);
      return;

    case "setGroup":
      await ownItems(tx, userId, op.itemIds);
      if (op.groupId) await ownGroup(tx, userId, op.groupId);
      await tx.libraryItem.updateMany({
        where: { id: { in: op.itemIds }, userId },
        data: { groupId: op.groupId, updatedAt: new Date() },
      });
      await tidy(tx, userId);
      return;

    case "renameGroup":
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        data: { name: op.name },
      });
      await touch(tx, { groupId: op.groupId, userId });
      return;
  }
}
