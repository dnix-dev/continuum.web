// Search order and fallback: TMDB, then TVmaze for TV. Comics and novels come
// from MangaUpdates, asked at the same time unless the search is narrowed.
import { MAX_ENTRIES } from "@/lib/customMedia";
import type { SearchScope } from "@/lib/searchScope";
import type { SearchResult } from "@/types/media";
import { SourceError } from "./http";
import { mangaUpdatesDetails, searchMangaUpdates } from "./mangaupdates";
import { rankResults } from "./rank";
import { searchTmdb, tmdbConfigured, tmdbDetails } from "./tmdb";
import { searchTvmaze, tvmazeDetails } from "./tvmaze";
import type { CatalogData, SourceName } from "./types";

/** TV and films; `null` if no source for them answered. */
async function searchScreen(query: string): Promise<SearchResult[] | null> {
  let results: SearchResult[] = [];
  let failed = !tmdbConfigured();
  if (!failed) {
    try {
      results = await searchTmdb(query);
    } catch (error) {
      console.error("TMDB search failed:", (error as Error).message);
      failed = true;
    }
  }
  // Fall back when TMDB is unavailable or knows no show by that name.
  if (!results.some((r) => r.type === "series" || r.type === "anime")) {
    try {
      results = [...results, ...(await searchTvmaze(query))];
    } catch (error) {
      console.error("TVmaze search failed:", (error as Error).message);
      if (failed) return null;
    }
  }
  return results;
}

// With TV and films also wanted, comics aren't waited for longer than this.
const READING_DEADLINE_MS = 3500;

/** Comics and novels; `null` if they couldn't be searched, or not in time. */
function searchReading(query: string, deadline?: number) {
  const search = searchMangaUpdates(query).catch((error: Error) => {
    console.error("MangaUpdates search failed:", error.message);
    return null;
  });
  if (!deadline) return search;
  // A late answer is still remembered, so trying again finds it.
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), deadline);
  });
  return Promise.race([search, late]).finally(() => clearTimeout(timer));
}

export async function searchSources(query: string, scope: SearchScope = "all") {
  // Only the sources the scope needs are asked. `undefined` means not asked.
  const [screen, reading] = await Promise.all([
    scope === "read" ? undefined : searchScreen(query),
    scope === "watch"
      ? undefined
      : searchReading(query, scope === "all" ? READING_DEADLINE_MS : undefined),
  ]);
  // One side failing is no reason to show nothing.
  if (screen === null && !reading?.length) {
    throw new SourceError("no source answered");
  }
  return {
    results: rankResults(query, screen ?? [], reading ?? []),
    readingMissing: reading === null,
  };
}

const RESULT_ID =
  /^(?:tmdb:(tv|movie|collection):\d{1,10}|tvmaze:tv:\d{1,10}|mangaupdates:series:\d{1,15})$/;

/** Which stored catalog title a result id means. */
export function parseResultId(resultId: string) {
  if (!RESULT_ID.test(resultId)) throw new SourceError("unknown result");
  const [source, kind, number] = resultId.split(":");
  return {
    source: source.toUpperCase() as SourceName,
    externalId: `${kind}:${number}`,
  };
}

/** The title and its full entry list, straight from the source. */
export async function fetchCatalog(
  source: SourceName,
  externalId: string,
): Promise<CatalogData> {
  const [kind, id] = externalId.split(":");
  // A series with no known chapter count is still listed; you give the count.
  if (source === "MANGAUPDATES") return mangaUpdatesDetails(id);
  const data =
    source === "TMDB" ? await tmdbDetails(kind, id) : await tvmazeDetails(id);
  if (!data.entries.length) throw new SourceError("nothing listed yet");
  return { ...data, entries: data.entries.slice(0, MAX_ENTRIES) };
}
