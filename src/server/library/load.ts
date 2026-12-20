// Reads one user's library. Every query is filtered by that user.
import { listedInstead } from "@/lib/originals";
import { recentSharedEntries } from "@/server/sharing/originals";
import { sharedSources } from "@/server/sharing/sourceTitles";
import { comparisonKey, ownSharable } from "@/server/sharing/ownTitles";
import type { Prisma } from "@/generated/prisma/client";
import type { LibraryData } from "@/lib/libraryOps";
import { isMovieType } from "@/lib/entries";
import { inListOrder } from "@/lib/listOrder";
import { makeCustomType } from "@/lib/mediaTypes";
import { orderDiffers } from "@/lib/orderDiffers";
import { db } from "@/server/db";
import { loadTours } from "@/server/tours";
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

/** How many of the source's chapters the user's lower total is hiding. */
export const cappedCount = (record: ItemRecord) =>
  record.chapterLimit === null
    ? 0
    : rowsOf({ ...record, chapterLimit: null }).length - rowsOf(record).length;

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
    link:
      record.linkName || record.linkUrl
        ? {
            name: record.linkName ?? undefined,
            url: record.linkUrl ?? undefined,
          }
        : undefined,
    notes: record.notes ?? undefined,
    rating: record.rating ?? undefined,
    skipped: record.skipped || undefined,
    addedAt: record.createdAt.getTime(),
    updatedAt: record.updatedAt.getTime(),
    progressAt: record.progressAt?.getTime(),
    pinnedAt: record.pinnedAt?.getTime(),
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
  const sources = groups.flatMap(
    (group) => group.sourceToken ?? group.formerSourceToken ?? [],
  );
  const live = sources.length
    ? await sharedSources(db, sources, userId)
    : (new Map() as Awaited<ReturnType<typeof sharedSources>>);
  // How many copies follow each of their links: counted, never who.
  const shared = groups.flatMap((group) => group.shareToken ?? []);
  const following = new Map(
    shared.length
      ? (
          await db.group.groupBy({
            by: ["sourceToken"],
            where: { sourceToken: { in: shared } },
            _count: true,
          })
        ).map((row) => [row.sourceToken, row._count])
      : [],
  );
  // How many hearts each of their shared groups has: counted, never who.
  const heartCounts = new Map(
    shared.length
      ? (
          await db.groupHeart.groupBy({
            by: ["groupId"],
            where: { group: { userId, shareToken: { not: null } } },
            _count: true,
          })
        ).map((row) => [row.groupId, row._count])
      : [],
  );
  // Which of their groups others won't see listed, for one just like it.
  const all = groups.length ? await recentSharedEntries(shared) : new Map();
  const unlisted = Object.fromEntries(
    groups.flatMap((group) => {
      const token = group.shareToken ?? `new:${group.id}`;
      const other = listedInstead(
        all.get(token) ?? {
          token,
          userId,
          creator: "",
          sharedAt: Date.now(),
          from: group.sourceToken ?? group.formerSourceToken ?? undefined,
          titles: records.flatMap((record) =>
            record.catalogTitleId &&
            !record.customTypeId &&
            record.memberships.some((m) => m.groupId === group.id)
              ? record.catalogTitleId
              : [],
          ),
        },
        all,
      );
      return other
        ? [
            [
              group.id,
              {
                token: other.token,
                creator: other.creator,
                mine: other.userId === userId,
              },
            ],
          ]
        : [];
    }),
  );
  const account = await db.user.findUnique({
    where: { id: userId },
    select: { sharingBlocked: true, isAdmin: true },
  });
  return {
    tours: await loadTours(userId),
    orders: Object.fromEntries(
      groups.flatMap((group) => {
        const members = records.flatMap((record) =>
          record.memberships
            .filter((m) => m.groupId === group.id)
            .map((m) => ({ ...m, itemId: record.id })),
        );
        // Only a group someone has ordered, or numbered, has anything to say.
        const placed = members.some((member) => member.position !== null);
        return placed || group.ranked
          ? [
              [
                group.id,
                {
                  ranked: group.ranked,
                  order: placed
                    ? inListOrder(members).map((member) => member.itemId)
                    : [],
                },
              ],
            ]
          : [];
      }),
    ),
    sharingBlocked: Boolean(account?.sharingBlocked),
    isAdmin: Boolean(account?.isAdmin),
    held: Object.fromEntries(
      groups.flatMap((group) => {
        const why = group.shareToken && all.get(group.shareToken)?.held;
        return why ? [[group.id, why]] : [];
      }),
    ),
    linkOnly: groups.flatMap((group) =>
      group.shareToken && !group.listed ? [group.id] : [],
    ),
    sharingEntries: groups.flatMap((group) =>
      group.shareToken && group.shareAddedEntries ? [group.id] : [],
    ),
    sharingSources: groups.flatMap((group) =>
      group.shareToken && group.shareSources ? [group.id] : [],
    ),
    sharingOwnTitles: groups.flatMap((group) =>
      group.shareToken && group.shareOwnTitles ? [group.id] : [],
    ),
    unlisted,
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
    seriesOrders: Object.fromEntries(
      groups.flatMap((group) =>
        group.shareToken && group.kind === "series"
          ? [[group.id, group.seriesOrder ?? "custom"]]
          : [],
      ),
    ),
    kinds: Object.fromEntries(
      groups.flatMap((group) =>
        group.shareToken ? [[group.id, group.kind ?? "recommendations"]] : [],
      ),
    ),
    hearts: Object.fromEntries(
      groups.flatMap((group) => {
        const n = group.shareToken ? (heartCounts.get(group.id) ?? 0) : 0;
        return n > 0 ? [[group.id, n]] : [];
      }),
    ),
    followers: Object.fromEntries(
      groups.flatMap((group) =>
        group.shareToken
          ? [[group.id, following.get(group.shareToken) ?? 0]]
          : [],
      ),
    ),
    // Linked copies of a ranked list whose order is not the creator's.
    orderDiffers: groups.flatMap((group) => {
      const source = group.sourceToken
        ? live.get(group.sourceToken)
        : undefined;
      if (!source?.ranked || source.kind === "series" || !source.order) {
        return [];
      }
      const mine = inListOrder(
        records.flatMap((record) => {
          const link = record.memberships.find((m) => m.groupId === group.id);
          // From a source by its id; typed in by its key, as the creator's is.
          const id =
            record.catalogTitleId && !record.customTypeId
              ? record.catalogTitleId
              : ownSharable(record)
                ? comparisonKey(record)
                : undefined;
          return link && id
            ? [{ ...link, itemId: record.id, catalogTitleId: id }]
            : [];
        }),
      ).map((member) => member.catalogTitleId);
      return orderDiffers(source.order, mine) ? [group.id] : [];
    }),
    updatable: groups.flatMap((group) =>
      group.sourceToken && live.has(group.sourceToken) ? [group.id] : [],
    ),
    relinkable: groups.flatMap((group) =>
      !group.sourceToken &&
      group.formerSourceToken &&
      live.has(group.formerSourceToken)
        ? [group.id]
        : [],
    ),
    sourceGone: groups.flatMap((group) =>
      group.sourceToken &&
      !live.has(group.sourceToken) &&
      !group.sourceGoneToldAt
        ? [group.id]
        : [],
    ),
    descriptions: Object.fromEntries(
      groups.flatMap((group) => {
        // Followed: the creator's words, as they stand now; yours where they
        // wrote none.
        const source = group.sourceToken
          ? live.get(group.sourceToken)
          : undefined;
        const text = source?.description || group.description;
        return text ? [[group.id, text]] : [];
      }),
    ),
    follows: Object.fromEntries(
      groups.flatMap((group) => {
        // Unlinked or not: a copy of theirs is still their titles.
        const token = group.sourceToken ?? group.formerSourceToken;
        const source = token ? live.get(token) : undefined;
        if (!source) return [];
        // Their order is only for comparing here, not for the page.
        const { order: _order, ...shown } = source;
        void _order;
        return [[group.id, { token: token!, ...shown }]];
      }),
    ),
    newestFirst: records.filter((r) => r.newestFirst).map((r) => r.id),
    dismissed: records.filter((r) => r.suggestionDismissed).map((r) => r.id),
  };
}
