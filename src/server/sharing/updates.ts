// New titles in the shared group an imported group was copied from. Only the
// owner's title list is read, and only while the link used is still live.
// Titles are only ever added; what the owner removes stays.
import { createHash, randomUUID } from "node:crypto";
import { entryRanges, missingEntries, missingFilms } from "@/lib/addedEntries";
import { compareWithCreator, isNewFromCreator } from "@/lib/creatorRemoved";
import { entryNoun } from "@/lib/customMedia";
import { isMovieType } from "@/lib/entries";
import { inListOrder } from "@/lib/listOrder";
import { orderDiffers } from "@/lib/orderDiffers";
import { typeLabel } from "@/lib/mediaTypes";
import type { SourceUpdates } from "@/lib/sourceUpdates";
import { db } from "@/server/db";
import { applyOp } from "@/server/library/apply";
import { ITEM_INCLUDE, rowsOf, typeOf } from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { pictureOf } from "@/server/sharing/shared";
import { posterFor } from "@/server/sharing/posters";
import { fillSharedSources } from "@/server/sharing/sourceLinks";
import { itemsFor } from "@/server/sharing/titleItems";
import {
  comparisonKey,
  keyOf,
  ownSharable,
  viewerOwnItems,
} from "@/server/sharing/ownTitles";

type SourceMembership = {
  item: Parameters<typeof rowsOf>[0];
};

/**
 * The chapters and episodes the creator typed in that the viewer's title lacks.
 * Only the season, number and name are read: never their progress or notes.
 * `itemId` is empty for a title the viewer does not have yet.
 */
async function typedEntries(
  userId: string,
  source: SourceMembership[],
  token: string,
) {
  const theirs = source.flatMap(({ item }) => {
    const catalog = item.catalogTitle;
    const type = typeOf(item);
    if (!catalog || item.customTypeId || isMovieType(type)) return [];
    const typed = item.entries.flatMap((row) =>
      row.catalogEntryId || row.hidden || row.number === null
        ? []
        : [
            {
              season: row.season ?? undefined,
              number: Number(row.number),
              title: row.title ?? "",
            },
          ],
    );
    return typed.length
      ? [{ catalog, type, typed, poster: posterFor(item, token) }]
      : [];
  });
  if (!theirs.length) return [];
  const owned = await db.libraryItem.findMany({
    where: {
      userId,
      catalogTitleId: { in: theirs.map(({ catalog }) => catalog.id) },
    },
    include: ITEM_INCLUDE,
  });
  return theirs.flatMap(({ catalog, type, typed, poster }) => {
    const mine = owned.find((item) => item.catalogTitleId === catalog.id);
    if (mine && isMovieType(typeOf(mine))) return [];
    const have = mine
      ? rowsOf(mine).map((row) => row.entry)
      : catalog.entries.map((entry) => ({
          season: entry.season ?? undefined,
          number: entry.number === null ? undefined : Number(entry.number),
        }));
    const entries = missingEntries(typed, have);
    return entries.length
      ? [{ catalogId: catalog.id, title: catalog.title, type, entries, poster }]
      : [];
  });
}

/**
 * The same for titles typed in by hand, when the creator passes those on: the
 * numbers the viewer's matching title lacks. Never the entries' names, which
 * stay private. A title the viewer doesn't have gets none here.
 */
async function typedOwnEntries(
  userId: string,
  source: SourceMembership[],
  token: string,
) {
  const theirs = source.flatMap(({ item }) =>
    ownSharable(item) && !isMovieType(typeOf(item)) ? [item] : [],
  );
  if (!theirs.length) return [];
  const owned = await viewerOwnItems(userId);
  return theirs.flatMap((item) => {
    const mine = owned.get(keyOf(item));
    if (!mine) return [];
    const typed = item.entries.flatMap((row) =>
      row.hidden || row.number === null
        ? []
        : [
            {
              season: row.season ?? undefined,
              number: Number(row.number),
              title: "",
            },
          ],
    );
    const have = rowsOf(mine).map((row) => row.entry);
    let entries = missingEntries(typed, have);
    // A copy is numbered from 1 with no seasons. Where the creator's numbering
    // differs from that, only as many as they have more of are new.
    const renumbered =
      (typed.some((e) => e.season !== undefined) &&
        have.every((e) => e.season === undefined)) ||
      (typed.some((e) => e.number === 0) && !have.some((e) => e.number === 0));
    if (renumbered) {
      const more = Math.max(typed.length - have.length, 0);
      entries = more ? entries.slice(-more) : [];
    }
    return entries.length
      ? [
          {
            catalogId: mine.id,
            itemId: mine.id,
            title: mine.title ?? "Untitled",
            type: typeOf(item),
            entries,
            poster: posterFor(item, token),
          },
        ]
      : [];
  });
}

/**
 * The films the creator added to a movie or collection that the viewer's lacks,
 * as the "add a film" change takes them. No progress, notes or tags.
 */
async function addedFilms(
  userId: string,
  source: SourceMembership[],
  token: string,
) {
  const theirs = source.flatMap(({ item }) => {
    const catalog = item.catalogTitle;
    if (!catalog || item.customTypeId || !isMovieType(typeOf(item))) return [];
    const films = item.entries.flatMap((row) =>
      row.catalogEntryId || row.hidden || !row.title
        ? []
        : [
            {
              title: row.title,
              tmdbId: row.tmdbId ?? undefined,
              date: row.releaseDate?.toISOString().slice(0, 10),
              year: row.releaseYear ? String(row.releaseYear) : undefined,
              isShort: row.isShort ?? undefined,
              isSpecial: row.isSpecial ?? undefined,
              runtime: row.runtime ?? undefined,
              // Added from the source's list, it carries no added date.
              fromSource: row.addedAt === null,
            },
          ],
    );
    return films.length
      ? [{ catalog, films, poster: posterFor(item, token) }]
      : [];
  });
  if (!theirs.length) return [];
  const owned = await db.libraryItem.findMany({
    where: {
      userId,
      catalogTitleId: { in: theirs.map(({ catalog }) => catalog.id) },
    },
    include: ITEM_INCLUDE,
  });
  return theirs.flatMap(({ catalog, films, poster }) => {
    const mine = owned.find((item) => item.catalogTitleId === catalog.id);
    if (mine && !isMovieType(typeOf(mine))) return [];
    const have = mine
      ? rowsOf(mine).map((row) => row.entry)
      : catalog.entries.map((entry) => ({
          title: entry.title ?? "",
          tmdbId: Number(entry.externalId) || undefined,
        }));
    const missing = missingFilms(films, have);
    return missing.length
      ? [
          {
            catalogId: catalog.id,
            title: catalog.title,
            films: missing,
            poster,
          },
        ]
      : [];
  });
}

/**
 * The chapters, episodes and films the viewer copied from the creator that the
 * creator has since taken out of a title they still share. Only entries copied
 * by the check are told: the viewer's own typing never is.
 */
async function removedEntries(
  mine: {
    memberships: { item: { id: string; catalogTitleId: string | null } }[];
  },
  source: { memberships: { item: Parameters<typeof rowsOf>[0] }[] },
  names: Map<string, string>,
) {
  const theirs = new Map(
    source.memberships.flatMap(({ item }) =>
      item.catalogTitleId && !item.customTypeId
        ? [[item.catalogTitleId, item] as const]
        : [],
    ),
  );
  const own = mine.memberships.flatMap(({ item }) =>
    item.catalogTitleId && theirs.has(item.catalogTitleId)
      ? [{ id: item.id, catalogTitleId: item.catalogTitleId }]
      : [],
  );
  if (!own.length) return [];
  const copied = await db.userEntry.findMany({
    where: {
      itemId: { in: own.map((item) => item.id) },
      fromCreator: true,
      hidden: false,
    },
    select: {
      id: true,
      itemId: true,
      season: true,
      number: true,
      title: true,
      tmdbId: true,
    },
  });
  const gone = copied.flatMap((row) => {
    const own_ = own.find((item) => item.id === row.itemId);
    const item = own_ && theirs.get(own_.catalogTitleId);
    if (!item) return [];
    const kept = item.entries.filter(
      (entry) => !entry.catalogEntryId && !entry.hidden,
    );
    const film = isMovieType(typeOf(item));
    const still = film
      ? kept.some(
          (entry) =>
            (row.tmdbId && entry.tmdbId === row.tmdbId) ||
            (entry.title ?? "").trim().toLowerCase() ===
              (row.title ?? "").trim().toLowerCase(),
        )
      : kept.some(
          (entry) =>
            (entry.season ?? null) === (row.season ?? null) &&
            Number(entry.number) === Number(row.number),
        );
    return still ? [] : [{ row, film, type: typeOf(item) }];
  });
  const byItem = Map.groupBy(gone, ({ row }) => row.itemId);
  return [...byItem].map(([itemId, list]) => {
    const film = list[0].film;
    const noun = film ? "film" : entryNoun(list[0].type);
    return {
      itemId,
      name: names.get(itemId) ?? "Untitled",
      noun,
      label: film
        ? list.map(({ row }) => row.title ?? "A film").join(", ")
        : entryRanges(
            noun,
            list.map(({ row }) => ({
              season: row.season ?? undefined,
              number: Number(row.number),
              title: row.title ?? "",
            })),
          ),
      count: list.length,
      entryIds: list.map(({ row }) => row.id),
    };
  });
}

/** Notes that an entry came from the creator, so their removing it is told. */
const markCopied = (entryId: string) =>
  db.userEntry.updateMany({
    where: { id: entryId },
    data: { fromCreator: true },
  });

/** What the source has that this group of the viewer's does not. */
async function missing(userId: string, groupId: string) {
  const mine = await db.group.findFirst({
    where: { id: groupId, userId },
    select: {
      sourceToken: true,
      creatorTitleIds: true,
      memberships: {
        select: {
          itemId: true,
          position: true,
          addedAt: true,
          item: {
            select: {
              id: true,
              catalogTitleId: true,
              customTypeId: true,
              title: true,
              type: true,
              year: true,
              customType: { select: { name: true } },
              catalogTitle: { select: { title: true } },
            },
          },
        },
      },
    },
  });
  if (!mine?.sourceToken) return null;
  const source = await db.group.findUnique({
    where: { shareToken: mine.sourceToken },
    include: {
      user: { select: { name: true, image: true } },
      memberships: {
        orderBy: { addedAt: "asc" },
        include: { item: { include: ITEM_INCLUDE } },
      },
    },
  });
  if (!source) return null;
  const have = new Set(mine.memberships.map((m) => m.item.catalogTitleId));
  // Titles of theirs that came from the creator and were taken out are not new.
  const known = new Set(mine.creatorTitleIds);
  const creator = {
    name: source.user.name,
    picture: pictureOf(source.user.image, mine.sourceToken),
  };
  // The creator's titles the viewer lacks, as the check lists them: those that
  // are new to the viewer, and those they took out of their copy themselves.
  const lacking = source.memberships.flatMap(({ item }) =>
    item.catalogTitle && !item.customTypeId && !have.has(item.catalogTitle.id)
      ? [
          [
            item.catalogTitle.id,
            {
              ...item.catalogTitle,
              kind: typeLabel(typeOf(item)),
              from: item,
              poster: posterFor(item, mine.sourceToken!),
            },
          ] as const,
        ]
      : [],
  );
  const titles = new Map(
    lacking.filter(([id]) => isNewFromCreator(id, have, known)),
  );
  const dropped = new Map(lacking.filter(([id]) => !titles.has(id)));
  // What a title is matched by: its catalogue id, or for one typed in, its name,
  // type and year, when the creator passes those on.
  const orderId = (
    item: Parameters<typeof ownSharable>[0] & { year: number | null },
  ) =>
    item.catalogTitleId && !item.customTypeId
      ? item.catalogTitleId
      : source.shareOwnTitles && ownSharable(item)
        ? comparisonKey(item)
        : undefined;
  // And the other way round: what is only in the viewer's.
  const theirs = new Set(
    source.memberships.flatMap(({ item }) =>
      item.catalogTitleId && !item.customTypeId ? item.catalogTitleId : [],
    ),
  );
  const compared = compareWithCreator(
    mine.memberships.flatMap((m) => m.item.catalogTitleId ?? []),
    [...theirs],
    mine.creatorTitleIds,
  );
  await db.group.updateMany({
    where: { id: groupId, userId },
    data: { creatorTitleIds: compared.known },
  });
  const gone = new Set(compared.removed);
  const nameOf = (item: (typeof mine.memberships)[number]["item"]) =>
    item.title ?? item.catalogTitle?.title ?? "Untitled";
  const removed = mine.memberships.flatMap(({ item }) =>
    item.catalogTitleId && gone.has(item.catalogTitleId)
      ? [{ itemId: item.id, name: nameOf(item) }]
      : [],
  );
  // Only the viewer's own additions: not what the creator took out. A title
  // typed in that the creator has too is in both.
  const theirIds = new Set(
    source.memberships.flatMap(({ item }) => orderId(item) ?? []),
  );
  const extra = mine.memberships.flatMap(({ item }) => {
    const id = orderId(item);
    return (id && theirIds.has(id)) ||
      (item.catalogTitleId && gone.has(item.catalogTitleId))
      ? []
      : [{ itemId: item.id, name: nameOf(item) }];
  });
  const goneEntries = source.shareAddedEntries
    ? await removedEntries(
        mine,
        source,
        new Map(mine.memberships.map(({ item }) => [item.id, nameOf(item)])),
      )
    : [];
  const entries: {
    catalogId: string;
    /** For a typed-in title: the viewer's own, which no catalogue id finds. */
    itemId?: string;
    title: string;
    type: ReturnType<typeof typeOf>;
    entries: { season?: number; number: number; title: string }[];
    poster?: string;
  }[] = source.shareAddedEntries
    ? [
        ...(await typedEntries(userId, source.memberships, mine.sourceToken)),
        ...(source.shareOwnTitles
          ? await typedOwnEntries(userId, source.memberships, mine.sourceToken)
          : []),
      ]
    : [];
  const films = source.shareAddedEntries
    ? await addedFilms(userId, source.memberships, mine.sourceToken)
    : [];
  // A ranked list is the creator's order: where the copy's differs, it can be
  // put in theirs (its own additions after).
  const creatorOrder = inListOrder(source.memberships).flatMap(({ item }) => {
    const id = orderId(item);
    return id ? [id] : [];
  });
  const myOrder = inListOrder(mine.memberships).flatMap(({ item }) => {
    const id = orderId(item);
    return id ? [id] : [];
  });
  const orderChanged =
    source.ranked &&
    source.kind !== "series" &&
    source.memberships.some((member) => member.position !== null) &&
    orderDiffers(creatorOrder, myOrder);
  const mineByCatalog = new Map(
    mine.memberships.flatMap(({ itemId, item }) => {
      const id = orderId(item);
      return id ? [[id, itemId] as const] : [];
    }),
  );
  const theirOrder = creatorOrder.flatMap((id) => mineByCatalog.get(id) ?? []);
  return {
    creator,
    titles,
    dropped,
    extra,
    removed,
    entries,
    films,
    goneEntries,
    orderChanged,
    theirOrder,
    creatorOrder,
  };
}

export async function sourceUpdates(
  userId: string,
  groupId: string,
): Promise<SourceUpdates> {
  const found = await missing(userId, groupId);
  if (!found) return { ok: false, reason: "gone" };
  return {
    ok: true,
    creator: found.creator,
    extra: found.extra,
    removed: found.removed,
    entries: [
      ...found.entries.map(({ catalogId, title, type, entries, poster }) => ({
        id: catalogId,
        name: title,
        noun: entryNoun(type),
        posterUrl: poster,
        label: entryRanges(entryNoun(type), entries),
        count: entries.length,
      })),
      ...found.films.map(({ catalogId, title, films, poster }) => ({
        id: catalogId,
        name: title,
        noun: "film",
        posterUrl: poster,
        label: films
          .map((film) => {
            const year = film.date?.slice(0, 4) ?? film.year;
            return year ? `${film.title} (${year})` : film.title;
          })
          .join(", "),
        count: films.length,
      })),
    ],
    removedEntries: found.goneEntries.map(
      ({ itemId, name, noun, label, count }) => ({
        itemId,
        name,
        noun,
        label,
        count,
      }),
    ),
    orderChanged: found.orderChanged,
    titles: [...found.titles].map(listed),
    dropped: [...found.dropped].map(listed),
  };
}

/**
 * Puts a copy of a ranked list in the creator's order. The titles they have
 * come first, as they place them; the copy's own additions stay after.
 */
export async function followCreatorOrder(
  userId: string,
  groupId: string,
): Promise<{ ok: boolean }> {
  try {
    const found = await missing(userId, groupId);
    if (!found) return { ok: false };
    if (found.orderChanged && found.theirOrder.length > 0) {
      await applyOp(
        userId,
        parseOp({ type: "reorderGroup", groupId, itemIds: found.theirOrder }),
      );
    }
    return { ok: true };
  } catch (error) {
    console.error("Following a creator's order failed:", error);
    return { ok: false };
  }
}

/** A title of the creator's, as the check lists it. */
function listed([id, catalog]: [
  string,
  {
    title: string;
    kind: string;
    year: number | null;
    poster?: string;
  },
]) {
  return {
    id,
    name: catalog.title,
    type: catalog.kind,
    year: catalog.year ?? undefined,
    posterUrl: catalog.poster,
  };
}

/**
 * Titles of the creator's that the viewer took out of their copy, put back by
 * their choice. Only those the check lists as removed by them can be added.
 */
export async function addBackTitles(
  userId: string,
  groupId: string,
  ids: string[],
): Promise<{ ok: boolean }> {
  try {
    const found = await missing(userId, groupId);
    if (!found) return { ok: false };
    const chosen = new Map(
      [...found.dropped].filter(([id]) => ids.includes(id)),
    );
    if (chosen.size > 0) {
      const itemIds = await itemsFor(userId, chosen);
      await applyOp(userId, parseOp({ type: "addToGroup", groupId, itemIds }));
    }
    return { ok: true };
  } catch (error) {
    console.error("Adding titles back from a shared group failed:", error);
    return { ok: false };
  }
}

export async function addSourceTitles(
  userId: string,
  groupId: string,
): Promise<{ ok: boolean }> {
  try {
    const found = await missing(userId, groupId);
    if (!found) return { ok: false };
    if (found.titles.size > 0) {
      const itemIds = await itemsFor(userId, found.titles);
      await applyOp(userId, parseOp({ type: "addToGroup", groupId, itemIds }));
    }
    // Links the creator now shares, for titles that have none here.
    await fillSharedSources(userId, groupId);
    // Looked up after the titles, so new ones are the viewer's by now.
    const after = await missing(userId, groupId);
    const typed = after?.entries ?? [];
    for (const { catalogId, films } of after?.films ?? []) {
      const item = await db.libraryItem.findFirst({
        where: { userId, catalogTitleId: catalogId },
        select: { id: true },
      });
      if (!item) continue;
      for (const film of films) {
        const entryId = randomUUID();
        await applyOp(
          userId,
          parseOp({ type: "addMovie", itemId: item.id, entryId, ...film }),
        );
        await markCopied(entryId);
      }
    }
    for (const { catalogId, itemId, entries } of typed) {
      const item = await db.libraryItem.findFirst({
        where: itemId
          ? { id: itemId, userId }
          : { userId, catalogTitleId: catalogId },
        select: { id: true },
      });
      if (!item) continue;
      for (const entry of entries) {
        const entryId = randomUUID();
        await applyOp(
          userId,
          parseOp({ type: "addEntry", itemId: item.id, entryId, ...entry }),
        );
        await markCopied(entryId);
      }
    }
    return { ok: true };
  } catch (error) {
    console.error("Adding new titles from a shared group failed:", error);
    return { ok: false };
  }
}

/**
 * What to do with the titles the creator removed: take them out of the group
 * (they stay in the library), or keep them as the viewer's own from now on.
 */
export async function settleRemoved(
  userId: string,
  groupId: string,
  keep: boolean,
) {
  const found = await missing(userId, groupId);
  if (!found?.removed.length) return;
  const itemIds = found.removed.map((title) => title.itemId);
  if (!keep) {
    await applyOp(
      userId,
      parseOp({ type: "removeFromGroup", groupId, itemIds }),
    );
    return;
  }
  const group = await db.group.findFirst({
    where: { id: groupId, userId },
    select: {
      creatorTitleIds: true,
      memberships: {
        where: { itemId: { in: itemIds } },
        select: { item: { select: { catalogTitleId: true } } },
      },
    },
  });
  if (!group) return;
  const kept = new Set(group.memberships.map((m) => m.item.catalogTitleId));
  await db.group.updateMany({
    where: { id: groupId, userId },
    data: {
      creatorTitleIds: group.creatorTitleIds.filter((id) => !kept.has(id)),
    },
  });
}

/**
 * What to do with the chapters, episodes and films the creator took out: keep
 * them as the viewer's own from now on, or delete them from the viewer's titles.
 */
export async function settleRemovedEntries(
  userId: string,
  groupId: string,
  keep: boolean,
) {
  const found = await missing(userId, groupId);
  if (!found?.goneEntries.length) return;
  const ids = found.goneEntries.flatMap((one) => one.entryIds);
  if (keep) {
    await db.userEntry.updateMany({
      where: { id: { in: ids }, item: { userId } },
      data: { fromCreator: false },
    });
    return;
  }
  for (const { itemId, entryIds } of found.goneEntries) {
    for (const entryId of entryIds) {
      try {
        await applyOp(
          userId,
          parseOp({ type: "removeEntry", itemId, entryId }),
        );
      } catch {
        // The last entry of a title stays: it is kept as the viewer's own.
        await db.userEntry.updateMany({
          where: { id: entryId, item: { userId } },
          data: { fromCreator: false },
        });
      }
    }
  }
}

/** Stops following the creator, remembering the link for a relink. */
export async function unlinkSource(userId: string, groupId: string) {
  const group = await db.group.findFirst({
    where: { id: groupId, userId },
    select: { sourceToken: true },
  });
  if (!group?.sourceToken) return;
  // Their words stay as they are now, to keep or change; yours if they have none.
  const source = await db.group.findUnique({
    where: { shareToken: group.sourceToken },
    select: { description: true },
  });
  await db.group.updateMany({
    where: { id: groupId, userId },
    data: {
      sourceToken: null,
      formerSourceToken: group.sourceToken,
      updatesToldHash: null,
      ...(source?.description ? { description: source.description } : {}),
    },
  });
}

/** Follows the creator again, while their link still works. */
export async function relinkSource(userId: string, groupId: string) {
  const group = await db.group.findFirst({
    where: { id: groupId, userId, sourceToken: null },
    select: { formerSourceToken: true },
  });
  const token = group?.formerSourceToken;
  if (!token) return;
  const live = await db.group.findUnique({
    where: { shareToken: token },
    select: { id: true },
  });
  if (!live) return;
  await db.group.updateMany({
    where: { id: groupId, userId },
    data: {
      sourceToken: token,
      formerSourceToken: null,
      updatesToldHash: null,
      sourceGoneToldAt: null,
    },
  });
}

/** What the viewer is told on opening a followed group, at most once a change. */
export type ChangeNotice =
  | { kind: "none" }
  | { kind: "gone" }
  | { kind: "updates"; creator: string; titles: number; more: number };

/**
 * Whether there is something to say about a followed group that was not said
 * yet. The creator's group is summed up as a fingerprint of what is new in it;
 * the same fingerprint is never announced twice, so opening the group again
 * stays quiet until the creator changes it once more. A creator who stopped
 * sharing is announced once.
 */
export async function changeNotice(
  userId: string,
  groupId: string,
): Promise<ChangeNotice> {
  const mine = await db.group.findFirst({
    where: { id: groupId, userId },
    select: {
      sourceToken: true,
      updatesToldHash: true,
      sourceGoneToldAt: true,
    },
  });
  if (!mine?.sourceToken) return { kind: "none" };
  const found = await missing(userId, groupId);
  if (!found) {
    if (mine.sourceGoneToldAt) return { kind: "none" };
    await db.group.updateMany({
      where: { id: groupId, userId },
      data: { sourceGoneToldAt: new Date() },
    });
    return { kind: "gone" };
  }
  const parts = [
    ...[...found.titles.keys()].map((id) => `t${id}`),
    ...found.entries.map((e) => `e${e.catalogId}:${e.entries.length}`),
    ...found.films.map((f) => `f${f.catalogId}:${f.films.length}`),
    ...found.removed.map((r) => `r${r.itemId}`),
    ...found.goneEntries.map((g) => `x${g.itemId}:${g.count}`),
    ...(found.orderChanged ? [`o${found.creatorOrder.join(",")}`] : []),
  ].sort();
  const hash = parts.length
    ? createHash("sha1").update(parts.join("|")).digest("hex")
    : null;
  if (hash === mine.updatesToldHash) return { kind: "none" };
  await db.group.updateMany({
    where: { id: groupId, userId },
    data: { updatesToldHash: hash },
  });
  if (!hash) return { kind: "none" };
  return {
    kind: "updates",
    creator: found.creator.name,
    titles: found.titles.size,
    more:
      found.entries.length +
      found.films.length +
      found.removed.length +
      found.goneEntries.length +
      (found.orderChanged ? 1 : 0),
  };
}

/**
 * A cheap fingerprint of the creator's group: how many titles it holds and
 * when the newest was added. It changes whenever a title is added or removed,
 * so an open page can ask this every so often and only run the full check
 * when it has moved. "gone" once the creator has stopped sharing.
 */
export async function sourceProbe(
  userId: string,
  groupId: string,
): Promise<string | null> {
  const mine = await db.group.findFirst({
    where: { id: groupId, userId },
    select: { sourceToken: true },
  });
  if (!mine?.sourceToken) return null;
  const source = await db.group.findUnique({
    where: { shareToken: mine.sourceToken },
    select: { id: true, ranked: true, shareAddedEntries: true },
  });
  if (!source) return "gone";
  const sum = await db.groupMembership.aggregate({
    where: { groupId: source.id },
    _count: true,
    _max: { addedAt: true },
  });
  // Also whether it is ranked and in what order, so a new ranking is noticed.
  const placed = await db.groupMembership.findMany({
    where: { groupId: source.id },
    select: { itemId: true, position: true, addedAt: true },
  });
  const order = inListOrder(placed)
    .map((member) => member.itemId)
    .join(",");
  // The chapters, episodes and films the creator typed in, when they share
  // them: adding or taking one out moves the fingerprint too.
  const typed = source.shareAddedEntries
    ? await db.userEntry.findMany({
        where: {
          catalogEntryId: null,
          hidden: false,
          item: { memberships: { some: { groupId: source.id } } },
        },
        select: { itemId: true, season: true, number: true, title: true },
      })
    : [];
  const entries = typed
    .map(
      (e) => `${e.itemId}/${e.season ?? ""}/${e.number ?? ""}/${e.title ?? ""}`,
    )
    .sort()
    .join("|");
  const look = createHash("sha1")
    .update(`${source.ranked}:${order}:${entries}`)
    .digest("hex")
    .slice(0, 8);
  return `${sum._count}:${sum._max.addedAt?.getTime() ?? 0}:${look}`;
}
