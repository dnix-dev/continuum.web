"use server";

import { headers } from "next/headers";
import type { LibraryData, SaveResult } from "@/lib/libraryOps";
import type { SearchAnswer } from "@/lib/searchAnswer";
import { parseScope } from "@/lib/searchScope";
import { auth } from "@/server/auth";
import { allowed } from "@/server/allowed";
import { holdOf, markDone } from "@/server/rateLimit";
import { applyOp } from "@/server/library/apply";
import {
  groupsWithTitle,
  searchSharedGroups as findSharedGroups,
  topSharedGroups,
  type GroupAnswer,
} from "@/server/sharing/searchGroups";
import {
  addBackTitles as addBackSourceTitles,
  addSourceTitles,
  followCreatorOrder,
  changeNotice,
  sourceProbe,
  type ChangeNotice,
  sourceUpdates,
  relinkSource,
  settleRemoved,
  settleRemovedEntries,
  unlinkSource,
} from "@/server/sharing/updates";
import { isGroupSort } from "@/lib/groupSort";
import type { SourceUpdates } from "@/lib/sourceUpdates";
import {
  cappedCount,
  ITEM_INCLUDE,
  loadLibrary,
  rowsOf,
} from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { db } from "@/server/db";
import { searchSources } from "@/server/search";
import { catalogForResult, storeCatalog } from "@/server/search/catalog";
import { fetchCatalog } from "@/server/search/index";
import { sourceInfo } from "@/server/search/info";
import { looseIncludes } from "@/lib/titleMatch";
import { loosely } from "@/server/search/forgiving";
import { jikanTrailer, tmdbTrailer } from "@/server/search/trailer";
import {
  searchTmdbMovies,
  tmdbCollectionFilms,
  tmdbConfigured,
  tmdbPoster,
  tmdbRuntime,
} from "@/server/search/tmdb";
import type { CollectionAnswer } from "@/lib/collectionCheck";
import type { EpisodeAnswer } from "@/lib/episodeCheck";
import type { SourceName } from "@/server/search/types";
import type { TitleInfo } from "@/lib/titleInfo";
import type { SearchResult } from "@/types/media";

// These can be called by anyone, so each checks the session itself.
async function currentUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id;
}

export async function saveLibrary(change: unknown): Promise<SaveResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, reason: "signed-out" };
  try {
    const op = parseOp(change);
    const item = await applyOp(userId, op);
    // The link is made on the server; the owner's page needs it back.
    if (op.type === "shareGroup" || op.type === "unshareGroup") {
      const group = await db.group.findFirst({
        where: { id: op.groupId, userId },
        select: { shareToken: true },
      });
      return { ok: true, shareToken: group?.shareToken ?? undefined };
    }
    return { ok: true, item: item ?? undefined };
  } catch (error) {
    // Details stay in the server log.
    console.error("Library change rejected:", error);
    return { ok: false, reason: "failed" };
  }
}

/** Shared groups by name, for the Group tab. `null` when it could not run. */
export async function searchSharedGroups(
  query: unknown,
  sort?: unknown,
  exact?: unknown,
): Promise<GroupAnswer | null> {
  const userId = await currentUserId();
  if (!userId || typeof query !== "string") return null;
  const term = query.trim().slice(0, 100);
  if (!term) return { status: "ok", groups: [] };
  if (!(await allowed(userId, "search"))) return null;
  try {
    return await findSharedGroups(
      userId,
      term,
      isGroupSort(sort) ? sort : undefined,
      exact === true,
    );
  } catch (error) {
    console.error("Shared group search failed:", error);
    return null;
  }
}

/**
 * Shared groups that hold a title matching the words, for when title search
 * finds nothing. `null` when it could not run.
 */
export async function findGroupsWithTitle(
  query: unknown,
  exact?: unknown,
): Promise<GroupAnswer | null> {
  const userId = await currentUserId();
  if (!userId || typeof query !== "string") return null;
  const term = query.trim().slice(0, 100);
  if (!term) return { status: "ok", groups: [] };
  if (!(await allowed(userId, "search"))) return null;
  try {
    return await groupsWithTitle(userId, term, exact === true);
  } catch (error) {
    console.error("Looking for groups with a title failed:", error);
    return null;
  }
}

/** The most-added shared groups, for an empty dashboard. `null` if it could not run. */
export async function loadSharedPresets(
  sort?: unknown,
): Promise<GroupAnswer | null> {
  const userId = await currentUserId();
  if (!userId) return null;
  try {
    return await topSharedGroups(
      userId,
      undefined,
      isGroupSort(sort) ? sort : undefined,
    );
  } catch (error) {
    console.error("Loading shared presets failed:", error);
    return null;
  }
}

export async function fetchLibrary(): Promise<LibraryData | null> {
  const userId = await currentUserId();
  return userId ? loadLibrary(userId) : null;
}

/** `null` means the search failed (or the session has ended). */
export async function searchTitles(
  query: unknown,
  scope?: unknown,
  exact?: unknown,
): Promise<SearchAnswer | null> {
  const userId = await currentUserId();
  if (!userId || typeof query !== "string") return null;
  const term = query.trim().slice(0, 100);
  if (!term) return { status: "ok", results: [], readingMissing: false };
  if (!(await allowed(userId, "search"))) return { status: "limited" };
  try {
    const found = await searchSources(term, parseScope(scope), exact === true);
    return { status: "ok", ...found };
  } catch (error) {
    console.error("Search failed:", (error as Error).message);
    return null;
  }
}

/** Films to add to a movie list; `null` means the search failed. */
export async function searchMovies(
  query: unknown,
): Promise<SearchResult[] | "limited" | null> {
  const userId = await currentUserId();
  if (!userId || !tmdbConfigured()) return null;
  if (typeof query !== "string") return null;
  const term = query.trim().slice(0, 100);
  if (!term) return [];
  if (!(await allowed(userId, "search"))) return "limited";
  try {
    return await loosely(term, searchTmdbMovies, {
      matches: (result) => looseIncludes(result.title, term),
      key: (result) => result.id,
    });
  } catch (error) {
    console.error("Movie search failed:", (error as Error).message);
    return null;
  }
}

/** The same for one film in your list; `null` if it fails. */
export async function fetchEntryInfo(
  itemId: unknown,
  entryId: unknown,
): Promise<TitleInfo | null> {
  const userId = await currentUserId();
  if (!userId || typeof itemId !== "string" || typeof entryId !== "string") {
    return null;
  }
  // Filtered by user, and the film's id comes from the database.
  const item = await db.libraryItem.findFirst({
    where: { id: itemId, userId },
    include: ITEM_INCLUDE,
  });
  const row = item && rowsOf(item).find((other) => other.id === entryId);
  const tmdbId = row?.entry.tmdbId;
  if (!tmdbId || !(await allowed(userId, "details"))) return null;
  try {
    return await sourceInfo("TMDB", `movie:${tmdbId}`);
  } catch (error) {
    console.error("Film details failed:", (error as Error).message);
    return null;
  }
}

/** The link to the trailer of one film in your list; `null` if there is none. */
export async function fetchEntryTrailer(
  itemId: unknown,
  entryId: unknown,
): Promise<string | null> {
  const userId = await currentUserId();
  if (!userId || typeof itemId !== "string" || typeof entryId !== "string") {
    return null;
  }
  // Filtered by user, and the film's id comes from the database.
  const item = await db.libraryItem.findFirst({
    where: { id: itemId, userId },
    include: ITEM_INCLUDE,
  });
  const row = item && rowsOf(item).find((other) => other.id === entryId);
  const tmdbId = row?.entry.tmdbId;
  if (!tmdbId || !tmdbConfigured() || !(await allowed(userId, "details")))
    return null;
  try {
    return (await tmdbTrailer("movie", String(tmdbId))) ?? null;
  } catch (error) {
    console.error("Film trailer failed:", (error as Error).message);
    return null;
  }
}

/**
 * The source's chapter count for a comic or novel about to be added: 0 if it
 * doesn't know, `null` if it can't be asked.
 */
export async function fetchChapterCount(
  resultId: unknown,
): Promise<number | null> {
  const userId = await currentUserId();
  if (!userId || typeof resultId !== "string") return null;
  if (!/^mangaupdates:series:\d{1,15}$/.test(resultId)) return null;
  if (!(await allowed(userId, "details"))) return null;
  try {
    // Stored now, so adding it doesn't ask the source again.
    const title = await catalogForResult(resultId);
    const last = await db.catalogEntry.aggregate({
      where: { titleId: title.id },
      _max: { number: true },
    });
    return Number(last._max.number ?? 0);
  } catch (error) {
    console.error("Chapter count failed:", (error as Error).message);
    return null;
  }
}

/**
 * Lengths in minutes for movies on screen; unknown ones are left out. `null`
 * means they weren't asked, so try again later.
 */
export async function fetchRuntimes(
  resultIds: unknown,
): Promise<Record<string, number> | null> {
  const userId = await currentUserId();
  if (!userId || !Array.isArray(resultIds)) return null;
  if (!(await allowed(userId, "runtimes"))) return null;
  const found = await Promise.all(
    // No more than a search shows.
    resultIds.slice(0, 25).map(async (resultId) => {
      const id = /^tmdb:movie:(\d{1,10})$/.exec(String(resultId))?.[1];
      const minutes = id && (await tmdbRuntime(id));
      return minutes ? [[String(resultId), minutes] as const] : [];
    }),
  );
  return Object.fromEntries(found.flat());
}

/**
 * Posters for films in a collection, by TMDB id; unknown ones are left out.
 * `null` means they weren't asked, so try again later.
 */
export async function fetchFilmPosters(
  tmdbIds: unknown,
): Promise<Record<string, string> | null> {
  const userId = await currentUserId();
  if (!userId || !Array.isArray(tmdbIds)) return null;
  if (!(await allowed(userId, "runtimes"))) return null;
  const found = await Promise.all(
    // No more than a collection shows at once.
    tmdbIds.slice(0, 50).map(async (value) => {
      const id = /^\d{1,10}$/.test(String(value)) ? String(value) : "";
      const url = id && (await tmdbPoster(id));
      return url ? [[id, url] as const] : [];
    }),
  );
  return Object.fromEntries(found.flat());
}

/** A searched film's length in minutes; `undefined` if that isn't known. */
export async function fetchRuntime(resultId: unknown) {
  const userId = await currentUserId();
  if (!userId || typeof resultId !== "string") return;
  if (!(await allowed(userId, "runtimes"))) return;
  const id = /^tmdb:movie:(\d{1,10})$/.exec(resultId)?.[1];
  return id ? tmdbRuntime(id) : undefined;
}

/** Description and facts for one of your searched titles; `null` if it fails. */
export async function fetchTitleInfo(
  itemId: unknown,
): Promise<TitleInfo | null> {
  const userId = await currentUserId();
  if (!userId || typeof itemId !== "string") return null;
  // Filtered by user, and the source's id comes from the database.
  const item = await db.libraryItem.findFirst({
    where: { id: itemId, userId },
    select: { catalogTitle: { select: { source: true, externalId: true } } },
  });
  const title = item?.catalogTitle;
  if (!title || !(await allowed(userId, "details"))) return null;
  try {
    return await sourceInfo(title.source as SourceName, title.externalId);
  } catch (error) {
    console.error("Title details failed:", (error as Error).message);
    return null;
  }
}

/**
 * The link to a title's trailer on YouTube; `null` when it has none or can't be
 * asked. Only titles from TMDB (movies and shows) have one.
 */
export async function fetchTrailer(itemId: unknown): Promise<string | null> {
  const userId = await currentUserId();
  if (!userId || typeof itemId !== "string") return null;
  // Filtered by user, and the source's id comes from the database.
  const item = await db.libraryItem.findFirst({
    where: { id: itemId, userId },
    select: {
      catalogTitle: {
        select: {
          source: true,
          externalId: true,
          type: true,
          title: true,
          year: true,
        },
      },
    },
  });
  const title = item?.catalogTitle;
  if (!title) return null;
  // A movie or show from TMDB has its videos there; a collection has none.
  const [kind, id] = title.externalId.split(":");
  const fromTmdb =
    title.source === "TMDB" &&
    tmdbConfigured() &&
    (kind === "movie" || kind === "tv") &&
    /^\d{1,10}$/.test(id);
  // Any other anime is looked up on Jikan by its name.
  const fromJikan = !fromTmdb && title.type === "ANIME";
  if (!fromTmdb && !fromJikan) return null;
  if (!(await allowed(userId, "details"))) return null;
  try {
    return (
      (fromTmdb
        ? await tmdbTrailer(kind as "movie" | "tv", id)
        : await jikanTrailer(title.title, title.year)) ?? null
    );
  } catch (error) {
    console.error("Trailer lookup failed:", (error as Error).message);
    return null;
  }
}

/**
 * The films of a collection found by search, before it is added: title and
 * release date, oldest first. `null` when they can't be asked.
 */
export async function fetchResultFilms(
  resultId: unknown,
): Promise<
  { title: string; releaseDate?: string; posterUrl?: string }[] | null
> {
  const userId = await currentUserId();
  if (!userId || typeof resultId !== "string" || !tmdbConfigured()) {
    return null;
  }
  const id = /^tmdb:collection:(\d{1,10})$/.exec(resultId)?.[1];
  if (!id || !(await allowed(userId, "details"))) return null;
  try {
    const set = await tmdbCollectionFilms({ collectionId: id });
    return (
      set?.films.map(({ title, releaseDate, posterUrl }) => ({
        title,
        releaseDate,
        posterUrl,
      })) ?? []
    );
  } catch (error) {
    console.error("Collection films failed:", (error as Error).message);
    return null;
  }
}

/**
 * The link to the trailer of a search result, before it is added: a movie or
 * show from TMDB by its id, an anime from any source by its name and year.
 * `null` when it has none or can't be asked.
 */
export async function fetchResultTrailer(
  resultId: unknown,
  title: unknown,
  year: unknown,
  type: unknown,
): Promise<string | null> {
  const userId = await currentUserId();
  if (!userId || typeof resultId !== "string" || typeof title !== "string") {
    return null;
  }
  const tmdb = /^tmdb:(movie|tv):(\d{1,10})$/.exec(resultId);
  const fromTmdb = Boolean(tmdb) && tmdbConfigured();
  const fromJikan = !fromTmdb && type === "anime" && title.trim() !== "";
  if (!fromTmdb && !fromJikan) return null;
  if (!(await allowed(userId, "details"))) return null;
  try {
    return (
      (fromTmdb && tmdb
        ? await tmdbTrailer(tmdb[1] as "movie" | "tv", tmdb[2])
        : await jikanTrailer(
            title,
            typeof year === "number" && Number.isFinite(year) ? year : null,
          )) ?? null
    );
  } catch (error) {
    console.error("Result trailer failed:", (error as Error).message);
    return null;
  }
}

/** How long what a source said about a title is reused instead of asked again. */
const CHECK_CACHE_MS = 5 * 60_000;
type CollectionSet = NonNullable<
  Awaited<ReturnType<typeof tmdbCollectionFilms>>
>;
const collectionAnswers = new Map<string, { at: number; set: CollectionSet }>();

/**
 * TMDB's current list of films for one of your collections, to compare with
 * yours; `null` if it couldn't be asked.
 */
export async function checkCollection(
  itemId: unknown,
): Promise<CollectionAnswer | null> {
  const userId = await currentUserId();
  if (!userId || typeof itemId !== "string") return null;
  // Filtered by user, and every id comes from the database.
  const item = await db.libraryItem.findFirst({
    where: { id: itemId, userId },
    include: ITEM_INCLUDE,
  });
  if (!item) return null;
  // The source is asked for most presses, so a title is held after a few.
  const handKey = `title:${userId}:${item.id}`;
  const cool = holdOf(handKey);
  if (!cool.ok) return { found: false, limited: { wait: cool.seconds } };
  if (!(await allowed(userId, "titlecheck"))) {
    return { found: false, limited: {} };
  }
  if (!(await allowed(userId, "details"))) return null;
  const catalog = item.catalogTitle;
  const collectionId =
    catalog?.source === "TMDB" && catalog.externalId.startsWith("collection:")
      ? catalog.externalId.slice("collection:".length)
      : undefined;
  const filmId = rowsOf(item).find((row) => row.entry.tmdbId)?.entry.tmdbId;
  // What TMDB said a moment ago for this collection is still right: no call.
  const cacheKey = `${collectionId ?? ""}|${filmId ?? ""}`;
  const cached = collectionAnswers.get(cacheKey);
  if (cached && Date.now() - cached.at < CHECK_CACHE_MS) {
    // No call was made, but the press counts: the wait is for the button.
    markDone(handKey);
    return { found: true, ...cached.set };
  }
  try {
    const set = await tmdbCollectionFilms({ collectionId, filmId });
    if (!set) return { found: false };
    collectionAnswers.set(cacheKey, { at: Date.now(), set });
    if (collectionAnswers.size > 500) collectionAnswers.clear();
    markDone(handKey);
    return { found: true, ...set };
  } catch (error) {
    console.error("Collection check failed:", (error as Error).message);
    return null;
  }
}

/**
 * Asks the source for a show's episodes again, now rather than at the next
 * visit, and says which are new. They are in the title from then on; `null`
 * if the source couldn't be asked.
 */
export async function checkEpisodes(
  itemId: unknown,
): Promise<EpisodeAnswer | null> {
  const userId = await currentUserId();
  if (!userId || typeof itemId !== "string") return null;
  // Filtered by user, and every id comes from the database.
  const item = await db.libraryItem.findFirst({
    where: { id: itemId, userId },
    include: ITEM_INCLUDE,
  });
  if (!item) return null;
  // The source is asked for most presses, so a title is held after a few.
  const handKey = `title:${userId}:${item.id}`;
  const cool = holdOf(handKey);
  if (!cool.ok) return { found: false, limited: { wait: cool.seconds } };
  if (!(await allowed(userId, "titlecheck"))) {
    return { found: false, limited: {} };
  }
  if (!(await allowed(userId, "details"))) return null;
  const catalog = item.catalogTitle;
  // Shows, and reading that MangaUpdates tracks; films have their own check.
  const show =
    ["TMDB", "TVMAZE"].includes(catalog?.source ?? "") &&
    ["SERIES", "ANIME"].includes(catalog?.type ?? "");
  const reading =
    catalog?.source === "MANGAUPDATES" &&
    ["MANGA", "MANHWA", "MANHUA", "NOVEL"].includes(catalog.type);
  if (!catalog || !(show || reading)) return { found: false };
  // A chapter you typed in that the source now lists too is not new to you.
  const typedChapters = new Set(
    reading
      ? item.entries
          .filter((row) => !row.catalogEntryId && !row.hidden)
          .map((row) => Number(row.number))
      : [],
  );
  const known = new Set(
    catalog.entries
      .filter((row) => !row.removedAt)
      .map((row) => row.externalId),
  );
  // Asked for in the last few minutes, by anyone: what is stored is current,
  // so the source is not asked again. A new episode someone else's check
  // found is already in the list; reloading brings it in.
  if (Date.now() - catalog.fetchedAt.getTime() < CHECK_CACHE_MS) {
    // No call was made, but the press counts: the wait is for the button.
    markDone(handKey);
    const hiddenIds = new Set(
      item.entries
        .filter((row) => row.hidden && row.catalogEntryId)
        .map((row) => row.catalogEntryId as string),
    );
    return {
      found: true,
      cached: true,
      capped: cappedCount(item),
      added: [],
      deleted: [...catalog.entries]
        .sort((one, two) => one.sortKey - two.sortKey)
        .filter(
          (row) => hiddenIds.has(row.id) && !row.removedAt && row.externalId,
        )
        .map((row) => ({
          id: row.id,
          season: row.season ?? undefined,
          number: row.number == null ? undefined : Number(row.number),
          title: row.title,
          date: row.releaseDate?.toISOString().slice(0, 10),
        })),
    };
  }
  try {
    const data = await fetchCatalog(
      catalog.source as SourceName,
      catalog.externalId,
    );
    const stored = await storeCatalog(data);
    markDone(handKey);
    // Entries of yours that were deleted but the source still lists.
    const hidden = new Set(
      item.entries
        .filter((row) => row.hidden && row.catalogEntryId)
        .map((row) => row.catalogEntryId as string),
    );
    const listed = new Set(data.entries.map((entry) => entry.externalId));
    const deleted = hidden.size
      ? (
          await db.catalogEntry.findMany({
            where: { titleId: stored.id, id: { in: [...hidden] } },
            orderBy: { sortKey: "asc" },
          })
        )
          .filter((row) => row.externalId && listed.has(row.externalId))
          .map((row) => ({
            id: row.id,
            season: row.season ?? undefined,
            number: row.number == null ? undefined : Number(row.number),
            title: row.title,
            date: row.releaseDate?.toISOString().slice(0, 10),
          }))
      : [];
    // Read again: the source may now be past the total, which ends the cap.
    const now = await db.libraryItem.findFirst({
      where: { id: item.id, userId },
      include: ITEM_INCLUDE,
    });
    return {
      found: true,
      capped: now ? cappedCount(now) : 0,
      deleted,
      added: data.entries
        .filter(
          (entry) =>
            !known.has(entry.externalId) &&
            !(entry.number !== undefined && typedChapters.has(entry.number)),
        )
        .map((entry) => ({
          season: entry.season,
          number: entry.number,
          title: entry.title,
          date: entry.releaseDate,
        })),
    };
  } catch (error) {
    console.error("Episode check failed:", (error as Error).message);
    return null;
  }
}

/** Titles the source of an imported group has that the group doesn't. */
export async function checkNewTitles(
  groupId: unknown,
  /** From the sync button itself, not a look after an answer. */
  byHand?: unknown,
): Promise<SourceUpdates> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") {
    return { ok: false, reason: "gone" };
  }
  // The same group may only be checked by hand so often.
  if (byHand === true) {
    const cool = holdOf(`sync:${userId}:${groupId}`);
    if (!cool.ok) return { ok: false, reason: "limited", wait: cool.seconds };
  }
  if (!(await allowed(userId, "sync"))) return { ok: false, reason: "limited" };
  const answer = await sourceUpdates(userId, groupId);
  // Only a check that worked counts toward the wait.
  if (byHand === true && answer.ok) markDone(`sync:${userId}:${groupId}`);
  return answer;
}

/** On opening a followed group: what is new since the viewer was last told. */
export async function announceChanges(groupId: unknown): Promise<ChangeNotice> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return { kind: "none" };
  try {
    return await changeNotice(userId, groupId);
  } catch {
    return { kind: "none" };
  }
}

/** A cheap fingerprint of the creator's group, for noticing a change. */
export async function probeSource(groupId: unknown): Promise<string | null> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return null;
  try {
    return await sourceProbe(userId, groupId);
  } catch {
    return null;
  }
}

export async function addNewTitles(groupId: unknown): Promise<{ ok: boolean }> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return { ok: false };
  if (!(await allowed(userId, "sync"))) return { ok: false };
  return addSourceTitles(userId, groupId);
}

export async function addBackTitles(
  groupId: unknown,
  ids: unknown,
): Promise<{ ok: boolean }> {
  const userId = await currentUserId();
  if (
    !userId ||
    typeof groupId !== "string" ||
    !Array.isArray(ids) ||
    !ids.every((id) => typeof id === "string")
  ) {
    return { ok: false };
  }
  if (!(await allowed(userId, "sync"))) return { ok: false };
  return addBackSourceTitles(userId, groupId, ids);
}

export async function applyCreatorOrder(
  groupId: unknown,
): Promise<{ ok: boolean }> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return { ok: false };
  if (!(await allowed(userId, "sync"))) return { ok: false };
  return followCreatorOrder(userId, groupId);
}

export async function unlinkCreator(groupId: unknown): Promise<void> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return;
  await unlinkSource(userId, groupId);
}

export async function settleRemovedTitles(
  groupId: unknown,
  keep: unknown,
): Promise<void> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return;
  await settleRemoved(userId, groupId, keep === true);
}

export async function settleRemovedEntryRows(
  groupId: unknown,
  keep: unknown,
): Promise<void> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return;
  await settleRemovedEntries(userId, groupId, keep === true);
}

export async function relinkCreator(groupId: unknown): Promise<void> {
  const userId = await currentUserId();
  if (!userId || typeof groupId !== "string") return;
  await relinkSource(userId, groupId);
}
