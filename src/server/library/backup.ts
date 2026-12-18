// One user's backup. Every query is filtered by that user.
import {
  BACKUP_VERSION,
  type Backup,
  type BackupEntry,
  type BackupTitle,
} from "@/lib/backup";
import type { CatalogEntry, UserEntry } from "@/generated/prisma/client";
import { db } from "@/server/db";

/** Leaves out what is empty or false, so the file holds only what is set. */
function set<T extends object>(values: T): T {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([, value]) => value !== null && value !== undefined && value !== false,
    ),
  ) as T;
}

const number = (value: { toString(): string } | null) =>
  value === null ? undefined : Number(value.toString());

function entryOf(row: UserEntry, source?: CatalogEntry): BackupEntry {
  return set<BackupEntry>({
    from: source
      ? set({
          externalId: source.externalId ?? undefined,
          season: source.season ?? undefined,
          number: number(source.number),
        })
      : undefined,
    watched: row.watched,
    skipped: row.skipped,
    watchedAt: row.watchedAt?.toISOString(),
    hidden: row.hidden,
    keepSeparate: row.keepSeparate,
    title: row.title ?? undefined,
    sortKey: row.sortKey ?? undefined,
    // A film marked "not short" has to stay that way, so false is kept below.
    isSpecial: row.isSpecial ?? undefined,
    tmdbId: row.tmdbId ?? undefined,
    runtime: row.runtime ?? undefined,
    positionMinutes: row.positionMinutes ?? undefined,
    positionAt: row.positionAt?.toISOString(),
    note: row.note ?? undefined,
    tag: row.tag ?? undefined,
    linkName: row.linkName ?? undefined,
    linkUrl: row.linkUrl ?? undefined,
    season: row.season ?? undefined,
    number: number(row.number),
    releaseYear: row.releaseYear ?? undefined,
    releaseDate: row.releaseDate?.toISOString(),
    addedAt: row.addedAt?.toISOString(),
  });
}

export async function buildBackup(
  userId: string,
  now = new Date(),
): Promise<Backup> {
  const [items, groups, customTypes] = await Promise.all([
    db.libraryItem.findMany({
      where: { userId },
      include: {
        entries: { include: { catalogEntry: true }, orderBy: { id: "asc" } },
        memberships: { orderBy: { addedAt: "asc" } },
        catalogTitle: true,
        customType: true,
      },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    }),
    db.group.findMany({ where: { userId }, orderBy: { id: "asc" } }),
    db.customType.findMany({ where: { userId }, orderBy: { name: "asc" } }),
  ]);

  const titles = items.map((item): BackupTitle => {
    const catalog = item.catalogTitle;
    return set<BackupTitle>({
      name: item.title ?? catalog?.title ?? "Untitled",
      from: catalog
        ? {
            source: catalog.source,
            externalId: catalog.externalId,
            type: catalog.type,
          }
        : undefined,
      type: item.type ?? undefined,
      title: item.title ?? undefined,
      year: item.year ?? undefined,
      customType: item.customType?.name,
      groups: item.memberships.map((membership) => membership.groupId),
      tag: item.tag ?? undefined,
      notes: item.notes ?? undefined,
      rating: item.rating ?? undefined,
      newestFirst: item.newestFirst,
      suggestionDismissed: item.suggestionDismissed,
      skipped: item.skipped || undefined,
      sourceKey: item.sourceKey ?? undefined,
      sourceName: item.sourceName ?? undefined,
      sourceUrl: item.sourceUrl ?? undefined,
      linkName: item.linkName ?? undefined,
      linkUrl: item.linkUrl ?? undefined,
      chapterLimit: item.chapterLimit ?? undefined,
      chapterLimitOf: item.chapterLimitOf ?? undefined,
      // An upload's address works only for this account's own copy.
      posterUrl: item.posterUrl?.startsWith("/")
        ? undefined
        : (item.posterUrl ?? undefined),
      progressAt: item.progressAt?.toISOString(),
      pinnedAt: item.pinnedAt?.toISOString(),
      entriesAddedAt: item.entriesAddedAt?.toISOString(),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
      entries: item.entries.map((row) => ({
        ...entryOf(row, row.catalogEntry ?? undefined),
        ...(row.isShort === null ? {} : { isShort: row.isShort }),
      })),
    });
  });

  return {
    app: "continuum",
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    customTypes: customTypes.map((type) => ({
      name: type.name,
      action: type.action,
      unit: type.unit,
    })),
    groups: groups.map((group) => ({ id: group.id, name: group.name })),
    titles,
  };
}
