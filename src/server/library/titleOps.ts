// Saving added, edited, deleted and grouped titles.
import { randomBytes } from "node:crypto";
import type {
  MediaType as DbType,
  TypeAction,
} from "@/generated/prisma/client";
import { MAX_PINS } from "@/lib/pins";
import { buildCustomItem } from "@/lib/customMedia";
import type { LibraryOp } from "@/lib/libraryOps";
import { isCustomType, typeInfo } from "@/lib/mediaTypes";
import { reordered } from "@/lib/listOrder";
import { sameTitles } from "@/lib/sameTitles";
import { sourceKind } from "@/lib/sources";
import { sharedSources } from "@/server/sharing/sourceTitles";
import { comparisonKey, ownSharable } from "@/server/sharing/ownTitles";
import type { MediaType } from "@/types/media";
import {
  NotAllowed,
  ownGroup,
  ownItem,
  ownItems,
  touch,
  writeRow,
  type Tx,
} from "./context";
import { applyEntryOp, type EntryOp } from "./entryOps";
import { addMembers, membersOf, placeAll, placeByRelease } from "./listOps";
import {
  ITEM_INCLUDE,
  rowsOf,
  toMediaItem,
  typeOf,
  type ItemRecord,
} from "./load";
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
  await tx.group.deleteMany({ where: { userId, memberships: { none: {} } } });
  await tx.customType.deleteMany({ where: { userId, items: { none: {} } } });
}

/** Applies the chapter total chosen while adding a comic or novel. */
async function setChapters(tx: Tx, item: ItemRecord, total?: number) {
  if (item.catalogTitle?.source !== "MANGAUPDATES") return item;
  const listed = Math.max(
    0,
    ...item.catalogTitle.entries.map((entry) => Number(entry.number)),
  );
  const chosen = total ?? listed;
  if (!chosen) throw new NotAllowed("no chapter total");
  if (chosen === listed) return item;
  if (chosen < listed) {
    await tx.libraryItem.update({
      where: { id: item.id },
      data: { chapterLimit: chosen, chapterLimitOf: listed },
    });
  } else {
    // The ones the source doesn't know of are the user's own.
    await tx.userEntry.createMany({
      data: Array.from({ length: chosen - listed }, (_, i) => ({
        itemId: item.id,
        number: listed + i + 1,
        sortKey: (listed + i + 1) * SPACING,
      })),
    });
  }
  return tx.libraryItem.findUniqueOrThrow({
    where: { id: item.id },
    include: ITEM_INCLUDE,
  });
}

/** Marks everything up to the chapter already read while adding it. */
async function markRead(
  tx: Tx,
  userId: string,
  item: ItemRecord,
  last?: number,
) {
  if (!last || item.catalogTitle?.source !== "MANGAUPDATES") return item;
  const entries = rowsOf(item)
    .map((row) => row.entry)
    .filter((entry) => entry.number !== undefined && entry.number <= last)
    .map((entry) => ({ id: entry.id, watched: true }));
  if (!entries.length) return item;
  await applyEntryOp(tx, userId, {
    type: "setWatched",
    itemId: item.id,
    entries,
    progressAt: Date.now(),
  });
  return tx.libraryItem.findUniqueOrThrow({
    where: { id: item.id },
    include: ITEM_INCLUDE,
  });
}

/** Whether a copied group still holds exactly its creator's titles. */
async function copiesSource(tx: Tx, userId: string, groupId: string) {
  const mine = await tx.group.findFirst({
    where: { id: groupId, userId },
    select: {
      sourceToken: true,
      formerSourceToken: true,
      memberships: {
        select: {
          item: {
            select: {
              catalogTitle: { select: { source: true, externalId: true } },
              catalogTitleId: true,
              customTypeId: true,
              type: true,
              title: true,
              year: true,
              customType: { select: { name: true } },
            },
          },
        },
      },
    },
  });
  const token = mine?.sourceToken ?? mine?.formerSourceToken;
  if (!mine || !token) return false;
  const source = (await sharedSources(tx, [token])).get(token);
  if (!source) return false;
  return sameTitles(
    mine.memberships.map(({ item }) =>
      item.catalogTitle
        ? `${item.catalogTitle.source.toLowerCase()}:${item.catalogTitle.externalId}`
        : ownSharable(item)
          ? comparisonKey(item)
          : undefined,
    ),
    source.titles,
  );
}

export async function applyTitleOp(
  tx: Tx,
  userId: string,
  op: TitleOp,
  /** For `addFromSearch`: looked up beforehand. */
  found?: { catalogTitleId: string; tag?: string },
) {
  switch (op.type) {
    case "addFromSearch": {
      if (!found) throw new NotAllowed("no catalog title");
      const item = await tx.libraryItem.create({
        data: { id: op.itemId, userId, ...found },
        include: ITEM_INCLUDE,
      });
      const sized = await setChapters(tx, item, op.chapters);
      return toMediaItem(await markRead(tx, userId, sized, op.read));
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
      // Only what is watched or read has somewhere it is watched or read.
      if (op.source && !sourceKind(typeOf(item))) {
        throw new NotAllowed("This type has no source.");
      }
      if (op.pinned && !item.pinnedAt) {
        const pins = await tx.libraryItem.count({
          where: { userId, pinnedAt: { not: null } },
        });
        if (pins >= MAX_PINS) throw new NotAllowed("Too many pinned titles.");
      }
      await tx.libraryItem.update({
        where: { id: item.id },
        data: {
          notes: op.notes === "" ? null : op.notes,
          tag: op.tag,
          // `null` clears all three parts; undefined leaves them alone.
          ...(op.source === undefined
            ? {}
            : {
                sourceKey: op.source?.key ?? null,
                sourceName: op.source?.name ?? null,
                sourceUrl: op.source?.url ?? null,
              }),
          ...(op.link === undefined
            ? {}
            : {
                linkName: op.link?.name ?? null,
                linkUrl: op.link?.url ?? null,
              }),
          title: op.title,
          year: op.year,
          newestFirst: op.newestFirst,
          suggestionDismissed: op.suggestionDismissed,
          skipped: op.skipped,
          // Pinning again keeps the first date, so the order holds.
          pinnedAt:
            op.pinned === undefined
              ? undefined
              : op.pinned
                ? (item.pinnedAt ?? new Date())
                : null,
        },
      });
      // A single movie's entry carries the movie's name.
      if (op.title !== undefined && typeOf(item) === "movie") {
        // A searched movie may have no row of the user's yet.
        for (const row of rowsOf(item)) {
          await writeRow(tx, item.id, row, { title: op.title });
        }
      }
      // Sort order and dismissals are view choices, not edits.
      const edited = [op.notes, op.tag, op.title, op.year, op.skipped].some(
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
        data: {
          id: op.groupId,
          userId,
          name: op.name,
        },
      });
      await addMembers(tx, op.groupId, op.itemIds);
      await tx.libraryItem.updateMany({
        where: { id: { in: op.itemIds }, userId },
        data: { updatedAt: new Date() },
      });
      await tidy(tx, userId);
      return;

    case "addToGroup":
      await ownItems(tx, userId, op.itemIds);
      await ownGroup(tx, userId, op.groupId);
      await addMembers(tx, op.groupId, op.itemIds);
      await tx.libraryItem.updateMany({
        where: { id: { in: op.itemIds }, userId },
        data: { updatedAt: new Date() },
      });
      return;

    case "removeFromGroup":
      await ownItems(tx, userId, op.itemIds);
      await ownGroup(tx, userId, op.groupId);
      // Only this group's place goes; the title stays in any other group.
      await tx.groupMembership.deleteMany({
        where: { groupId: op.groupId, itemId: { in: op.itemIds } },
      });
      await tx.libraryItem.updateMany({
        where: { id: { in: op.itemIds }, userId },
        data: { updatedAt: new Date() },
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

    case "setGroupRanked":
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        data: { ranked: op.ranked },
      });
      return;

    case "reorderGroup": {
      await ownGroup(tx, userId, op.groupId);
      const members = await membersOf(tx, op.groupId);
      const next = reordered(
        members.map((member) => member.itemId),
        op.itemIds,
      );
      if (!next) throw new NotAllowed("order");
      await placeAll(tx, op.groupId, next);
      return;
    }

    case "setGroupDescription":
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        data: { description: op.description || null },
      });
      return;

    case "setShareEntries":
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        data: { shareAddedEntries: op.on },
      });
      return;

    case "setShareSources":
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        data: { shareSources: op.on },
      });
      return;

    case "setShareOwnTitles":
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        data: { shareOwnTitles: op.on },
      });
      return;

    case "setShareListed":
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        data: { listed: op.on },
      });
      return;

    case "setShareKind": {
      const group = await ownGroup(tx, userId, op.groupId);
      // Said of a shared group only.
      if (!group.shareToken) return;
      await tx.group.update({
        where: { id: op.groupId },
        data: {
          kind: op.kind,
          // Only a series has an order; one that becomes a series keeps its own.
          seriesOrder:
            op.kind === "series" ? (group.seriesOrder ?? "custom") : null,
        },
      });
      return;
    }

    case "setShareOrder": {
      const group = await ownGroup(tx, userId, op.groupId);
      if (!group.shareToken || group.kind !== "series") return;
      await tx.group.update({
        where: { id: op.groupId },
        data: { seriesOrder: op.order },
      });
      // By release: the list is put in year order now.
      if (op.order === "release") await placeByRelease(tx, op.groupId);
      return;
    }

    case "shareGroup": {
      const group = await ownGroup(tx, userId, op.groupId);
      // Already shared: the same link stays.
      if (group.shareToken) return;
      const account = await tx.user.findUnique({
        where: { id: userId },
        select: { sharingBlocked: true },
      });
      if (account?.sharingBlocked) return;
      // A copy with nothing changed would only repeat its creator's link.
      if (await copiesSource(tx, userId, op.groupId)) return;
      await tx.group.update({
        where: { id: op.groupId },
        data: {
          shareToken: randomBytes(24).toString("base64url"),
          sharedAt: new Date(),
          // A new link starts private (not listed), with typed entries and
          // the titles typed in with "Add your own" on.
          listed: false,
          shareAddedEntries: true,
          shareOwnTitles: true,
          kind: op.kind,
          seriesOrder: op.kind === "series" ? (op.order ?? "custom") : null,
        },
      });
      if (op.kind === "series" && op.order === "release") {
        await placeByRelease(tx, op.groupId);
      }
      return;
    }

    case "unshareGroup":
      // Clearing the token kills the link; copies people made stay.
      await ownGroup(tx, userId, op.groupId);
      await tx.group.update({
        where: { id: op.groupId },
        // A new link starts without sharing typed-in entries again.
        data: {
          shareToken: null,
          sharedAt: null,
          shareAddedEntries: false,
          shareSources: false,
          shareOwnTitles: false,
          listed: true,
          kind: null,
          seriesOrder: null,
        },
      });
      return;
  }
}
