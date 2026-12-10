// Reads one user's library. Every query is filtered by that user.
import { sharedSources } from "@/server/sharing/sourceTitles";
import type { Prisma } from "@/generated/prisma/client";
import type { LibraryData } from "@/lib/libraryOps";
import { isMovieType } from "@/lib/entries";
import { makeCustomType } from "@/lib/mediaTypes";
import { db } from "@/server/db";
import type { MediaItem, MediaType, TypeAction } from "@/types/media";
import { mergeRows } from "./rows";

export const ITEM_INCLUDE = {
  customType: true,
  entries: true,
  memberships: { orderBy: { addedAt: "asc" } },
  catalogTitle: { include: { entries: true } },
} satisfies Prisma.LibraryItemInclude;

export type ItemRecord = Prisma.LibraryItemGetPayload<{
  include: typeof ITEM_INCLUDE;
}>;

export function typeOf(record: ItemRecord): MediaType {
  const type = record.type ?? record.catalogTitle?.type;
  if (type === "CUSTOM" && record.customType) {
    const { action, unit, name } = record.customType;
    return makeCustomType(action.toLowerCase() as TypeAction, unit, name);
  }
  return (type ?? "SERIES").toLowerCase() as MediaType;
}

export const rowsOf = (record: ItemRecord) =>
  mergeRows(
    typeOf(record),
    record.catalogTitle?.entries ?? [],
    record.entries,
    record.chapterLimit === null || record.chapterLimitOf === null
      ? undefined
      : { limit: record.chapterLimit, of: record.chapterLimitOf },
  );

/**
 * The films a collection's user removed: their own hidden rows, and the source's
 * films they hid. Only films have TMDB ids, so other titles have none.
 */
export function removedFilmsOf(record: ItemRecord): number[] | undefined {
  if (!isMovieType(typeOf(record))) return undefined;
  const sourceIds = new Map(
    (record.catalogTitle?.entries ?? []).map((entry) => [
      entry.id,
      entry.externalId,
    ]),
  );
  const ids = record.entries.flatMap((row) => {
    if (!row.hidden) return [];
    const tmdbId = row.catalogEntryId
      ? Number(sourceIds.get(row.catalogEntryId))
      : row.tmdbId;
    return tmdbId ? [tmdbId] : [];
  });
  return [...new Set(ids)];
}

export function toMediaItem(record: ItemRecord): MediaItem {
  const catalog = record.catalogTitle;
  const groupIds = record.memberships.map((membership) => membership.groupId);
  return {
    id: record.id,
    type: typeOf(record),
    title: record.title ?? catalog?.title ?? "Untitled",
    year: record.year ?? catalog?.year ?? undefined,
    custom: !catalog,
    posterUrl: record.posterUrl ?? catalog?.posterUrl ?? undefined,
    ownPoster: record.posterUrl !== null,
    // The same form as a search result's id.
    sourceId: catalog
      ? `${catalog.source.toLowerCase()}:${catalog.externalId}`
      : undefined,
    groupId: groupIds[0],
    groupIds,
    tag: record.tag ?? undefined,
    source:
      record.sourceKey || record.sourceName || record.sourceUrl
        ? {
            key: record.sourceKey ?? undefined,
            name: record.sourceName ?? undefined,
            url: record.sourceUrl ?? undefined,
          }
        : undefined,
    notes: record.notes ?? undefined,
    rating: record.rating ?? undefined,
    addedAt: record.createdAt.getTime(),
    updatedAt: record.updatedAt.getTime(),
    progressAt: record.progressAt?.getTime(),
    newEntriesAt: record.entriesAddedAt?.getTime(),
    entries: rowsOf(record).map((row) => row.entry),
    removedFilms: removedFilmsOf(record),
  };
}

export async function loadLibrary(userId: string): Promise<LibraryData> {
  const [records, groups] = await Promise.all([
    db.libraryItem.findMany({
      where: { userId },
      include: ITEM_INCLUDE,
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    }),
    db.group.findMany({ where: { userId } }),
  ]);
  const sources = groups.flatMap((group) => group.sourceToken ?? []);
  const live = sources.length
    ? await sharedSources(db, sources)
    : new Map<string, { creator: string; titles: string[] }>();
  return {
    items: records.map(toMediaItem),
    groups: Object.fromEntries(groups.map((group) => [group.id, group.name])),
    shares: Object.fromEntries(
      groups.flatMap((group) =>
        group.shareToken ? [[group.id, group.shareToken]] : [],
      ),
    ),
    imports: Object.fromEntries(
      groups.flatMap((group) =>
        group.shareToken ? [[group.id, group.importCount]] : [],
      ),
    ),
    updatable: groups.flatMap((group) =>
      group.sourceToken && live.has(group.sourceToken) ? [group.id] : [],
    ),
    follows: Object.fromEntries(
      groups.flatMap((group) => {
        const source = group.sourceToken && live.get(group.sourceToken);
        return source
          ? [[group.id, { token: group.sourceToken!, ...source }]]
          : [];
      }),
    ),
    newestFirst: records.filter((r) => r.newestFirst).map((r) => r.id),
    dismissed: records.filter((r) => r.suggestionDismissed).map((r) => r.id),
  };
}
