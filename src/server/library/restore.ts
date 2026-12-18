// Adds a backup to one user's library. Every query is filtered by that user.
import { randomUUID } from "node:crypto";
import type {
  MediaType as DbType,
  TypeAction,
} from "@/generated/prisma/client";
import type {
  Backup,
  BackupTitle,
  RestorePreview,
  RestoreResult,
} from "@/lib/backup";
import { entryNoun } from "@/lib/customMedia";
import { db } from "@/server/db";
import { parseResultId } from "@/server/search";
import { catalogForResult } from "@/server/search/catalog";
import { ITEM_INCLUDE, typeOf, type ItemRecord } from "./load";
import { planRows } from "./restoreRows";

/** The most titles one restore asks the sources for; the rest wait a turn. */
const MAX_FETCHES = 200;

const dateOf = (value?: string) => (value ? new Date(value) : undefined);

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Which of the user's titles each title in the file is, if any. */
function matcher(records: ItemRecord[]) {
  const claimed = new Set<string>();
  return (title: BackupTitle) => {
    const found = records.find((record) => {
      if (claimed.has(record.id)) return false;
      const catalog = record.catalogTitle;
      if (title.from) {
        return (
          catalog?.source === title.from.source &&
          catalog.externalId === title.from.externalId
        );
      }
      return (
        !catalog &&
        sameName(record.title ?? "", title.title ?? title.name) &&
        record.type === (title.type ?? null) &&
        (record.customType?.name ?? undefined) === title.customType &&
        (record.year ?? undefined) === title.year
      );
    });
    if (found) claimed.add(found.id);
    return found;
  };
}

const itemsOf = (userId: string) =>
  db.libraryItem.findMany({
    where: { userId },
    include: ITEM_INCLUDE,
    orderBy: { id: "asc" },
  });

/** Pairs each group in the file with one of the user's of the same name. */
async function matchGroups(userId: string, backup: Backup) {
  const groups = await db.group.findMany({
    where: { userId },
    orderBy: { id: "asc" },
  });
  const claimed = new Set<string>();
  const wanted = new Set(backup.titles.flatMap((title) => title.groups ?? []));
  return backup.groups
    .filter((group) => wanted.has(group.id))
    .map((group) => {
      const mine = groups.find(
        (g) => !claimed.has(g.id) && sameName(g.name, group.name),
      );
      if (mine) claimed.add(mine.id);
      return { ...group, existing: mine?.id };
    });
}

async function newItem(
  userId: string,
  title: BackupTitle,
  backup: Backup,
  catalogTitleId?: string,
) {
  const custom = backup.customTypes.find((t) => t.name === title.customType);
  const customTypeId = custom
    ? (
        await db.customType.upsert({
          where: { userId_name: { userId, name: custom.name } },
          update: {},
          create: {
            userId,
            name: custom.name,
            unit: custom.unit,
            action: custom.action as TypeAction,
          },
        })
      ).id
    : null;
  return db.libraryItem.create({
    data: {
      id: randomUUID(),
      userId,
      catalogTitleId,
      // Without a source, the file's name and type are all there is.
      type: (title.type ?? (catalogTitleId ? null : "SERIES")) as DbType | null,
      title: title.title ?? (catalogTitleId ? null : title.name.slice(0, 120)),
      year: title.year,
      customTypeId,
      tag: title.tag,
      notes: title.notes,
      rating: title.rating,
      newestFirst: title.newestFirst,
      suggestionDismissed: title.suggestionDismissed,
      skipped: title.skipped,
      sourceKey: title.sourceKey,
      sourceName: title.sourceName,
      sourceUrl: title.sourceUrl,
      linkName: title.linkName,
      linkUrl: title.linkUrl,
      chapterLimit: title.chapterLimit,
      chapterLimitOf: title.chapterLimitOf,
      posterUrl: title.posterUrl,
      progressAt: dateOf(title.progressAt),
      pinnedAt: dateOf(title.pinnedAt),
      entriesAddedAt: dateOf(title.entriesAddedAt),
      createdAt: dateOf(title.createdAt),
      updatedAt: dateOf(title.updatedAt),
    },
    include: ITEM_INCLUDE,
  });
}

/** What the file would add to one title. */
function planItem(record: ItemRecord, title: BackupTitle, isNew: boolean) {
  const { create, update } = planRows(
    title.entries,
    record.catalogTitle?.entries ?? [],
    record.entries,
    isNew,
    entryNoun(typeOf(record)) === "chapter",
  );
  // What the title itself lacks.
  const details = isNew
    ? {}
    : Object.fromEntries(
        Object.entries({
          notes: record.notes ? undefined : title.notes,
          tag: record.tag ? undefined : title.tag,
          rating: record.rating === null ? title.rating : undefined,
          posterUrl: record.posterUrl ? undefined : title.posterUrl,
          pinnedAt: record.pinnedAt ? undefined : dateOf(title.pinnedAt),
          ...(record.sourceKey || record.sourceName || record.sourceUrl
            ? {}
            : {
                sourceKey: title.sourceKey,
                sourceName: title.sourceName,
                sourceUrl: title.sourceUrl,
              }),
          ...(record.linkName || record.linkUrl
            ? {}
            : { linkName: title.linkName, linkUrl: title.linkUrl }),
        }).filter(([, value]) => value !== undefined && value !== ""),
      );
  const changes =
    create.length + update.length + Object.keys(details).length > 0;
  return { create, update, details, changes };
}

/** Fills one title. Returns whether anything changed. */
async function fillItem(
  record: ItemRecord,
  title: BackupTitle,
  isNew: boolean,
) {
  const { create, update, details, changes } = planItem(record, title, isNew);
  if (!changes) return false;

  const ticked = [...create, ...update.map((u) => u.data)].some(
    (row) => row.watched,
  );
  const progressAt = dateOf(title.progressAt);
  await db.$transaction([
    db.userEntry.createMany({
      data: create.map((row) => ({ ...row, itemId: record.id })),
      skipDuplicates: true,
    }),
    ...update.map(({ id, data }) =>
      db.userEntry.update({ where: { id, itemId: record.id }, data }),
    ),
    ...(isNew
      ? []
      : [
          db.libraryItem.update({
            where: { id: record.id, userId: record.userId },
            data: {
              ...details,
              updatedAt: new Date(),
              ...(ticked &&
              progressAt &&
              (!record.progressAt || progressAt > record.progressAt)
                ? { progressAt }
                : {}),
            },
          }),
        ]),
  ]);
  return true;
}

/** The stored catalog title, asking its source only when there is none. */
async function catalogOf(
  from: NonNullable<BackupTitle["from"]>,
  budget: { fetches: number },
) {
  const resultId = `${from.source.toLowerCase()}:${from.externalId}`;
  const { source, externalId } = parseResultId(resultId);
  const stored = await db.catalogTitle.findFirst({
    where: { source, externalId },
  });
  if (stored) return stored;
  if (budget.fetches <= 0) throw new Error("enough for one turn");
  budget.fetches--;
  return catalogForResult(resultId);
}

export async function previewRestore(
  userId: string,
  backup: Backup,
): Promise<RestorePreview> {
  const match = matcher(await itemsOf(userId));
  const groups = await matchGroups(userId, backup);
  const groupIds = new Map(groups.map((g) => [g.id, g.existing]));
  let existingTitles = 0;
  let updates = 0;
  for (const title of backup.titles) {
    const record = match(title);
    if (!record) continue;
    existingTitles++;
    // Joining a group it isn't in counts as gaining something.
    const joins = (title.groups ?? []).some(
      (id) =>
        groupIds.has(id) &&
        !record.memberships.some((m) => m.groupId === groupIds.get(id)),
    );
    if (joins || planItem(record, title, false).changes) updates++;
  }
  return {
    newTitles: backup.titles.length - existingTitles,
    existingTitles,
    updates,
    newGroups: groups.filter((group) => !group.existing).length,
    watched: backup.titles.reduce(
      (sum, title) => sum + title.entries.filter((e) => e.watched).length,
      0,
    ),
  };
}

export async function restoreBackup(
  userId: string,
  backup: Backup,
): Promise<RestoreResult> {
  const match = matcher(await itemsOf(userId));
  const result: RestoreResult = { added: 0, updated: 0, failed: [] };
  const budget = { fetches: MAX_FETCHES };
  /** Group id in the file, to the ids of the titles in it. */
  const members = new Map<string, string[]>();

  // One at a time: the sources are asked politely, and one title that fails
  // doesn't sink the rest.
  for (const title of backup.titles) {
    try {
      let record = match(title);
      const isNew = !record;
      if (!record) {
        const catalog = title.from
          ? await catalogOf(title.from, budget)
          : undefined;
        record = await newItem(userId, title, backup, catalog?.id);
      }
      const changed = await fillItem(record, title, isNew);
      if (isNew) result.added++;
      else if (changed) result.updated++;
      for (const group of title.groups ?? []) {
        members.set(group, [...(members.get(group) ?? []), record.id]);
      }
    } catch (error) {
      console.error("Restoring a title failed:", (error as Error).message);
      result.failed.push(title.name);
    }
  }

  for (const group of await matchGroups(userId, backup)) {
    const itemIds = members.get(group.id);
    if (!itemIds) continue;
    const groupId =
      group.existing ??
      (await db.group.create({ data: { userId, name: group.name } })).id;
    await db.groupMembership.createMany({
      data: itemIds.map((itemId) => ({ groupId, itemId })),
      skipDuplicates: true,
    });
  }
  return result;
}
