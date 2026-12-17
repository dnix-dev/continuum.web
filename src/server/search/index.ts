// Search order and fallback: TMDB, then TVmaze for TV. Comics and novels come
// from MangaUpdates, asked at the same time unless the search is narrowed.
import { MAX_ENTRIES } from "@/lib/customMedia";
import type { SearchNote } from "@/lib/searchAnswer";
import type { SearchScope } from "@/lib/searchScope";
import {
  joinedWords,
  looksFound,
  plain,
  spacedForms,
  splitYear,
} from "@/lib/titleMatch";
import type { SearchResult } from "@/types/media";
import { exactOnly } from "@/lib/exactMatch";
import { closeTitles, nearest, unique } from "./forgiving";
import { SourceError } from "./http";
import { mangaUpdatesDetails, searchMangaUpdates } from "./mangaupdates";
import { rankResults } from "./rank";
import {
  searchTmdb,
  searchTmdbYear,
  tmdbConfigured,
  tmdbDetails,
} from "./tmdb";
import { searchTvmaze, tvmazeDetails } from "./tvmaze";
import type { CatalogData, SourceName } from "./types";

interface Found {
  results: SearchResult[];
  readingMissing: boolean;
  note?: SearchNote;
}

/** TV and films; `null` if no source for them answered. */
async function searchScreen(
  query: string,
  year?: number,
): Promise<SearchResult[] | null> {
  let results: SearchResult[] = [];
  let failed = !tmdbConfigured();
  if (!failed) {
    try {
      // With a year, that year's come first: they may be far down the list.
      results = year
        ? unique(
            (
              await Promise.all([
                searchTmdbYear(query, year),
                searchTmdb(query),
              ])
            ).flat(),
          )
        : await searchTmdb(query);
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

/** TMDB's titles with this word in the name; none if it can't be asked. */
async function containing(name: string, year?: number) {
  if (!tmdbConfigured()) return [];
  const results = await (
    year ? searchTmdbYear(name, year) : searchTmdb(name)
  ).catch(() => []);
  return results.filter((result) => plain(result.title).includes(plain(name)));
}

// With TV and films also wanted, comics aren't waited for longer than this.
const READING_DEADLINE_MS = 3500;

/** Comics and novels; `null` if they couldn't be searched, or not in time. */
function searchReading(query: string, deadline?: number, year?: number) {
  const search = searchMangaUpdates(query, year).catch((error: Error) => {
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

/** Both sides of one search, for the words as given. */
async function ask(query: string, scope: SearchScope, year?: number) {
  // Only the sources the scope needs are asked. `undefined` means not asked.
  const [screen, reading] = await Promise.all([
    scope === "read" ? undefined : searchScreen(query, year),
    scope === "watch"
      ? undefined
      : searchReading(
          query,
          scope === "all" ? READING_DEADLINE_MS : undefined,
          year,
        ),
  ]);
  // One side failing is no reason to show nothing.
  if (screen === null && !reading?.length) {
    throw new SourceError("no source answered");
  }
  return {
    screen: screen ?? [],
    reading: reading ?? [],
    readingMissing: reading === null,
  };
}

/**
 * Exact match: the words go to the sources once, as typed, and only titles
 * named exactly that are kept. None of the forgiving below is used.
 */
async function searchExact(query: string, scope: SearchScope): Promise<Found> {
  const found = await ask(query, scope);
  const results = rankResults(
    query,
    exactOnly(query, found.screen),
    exactOnly(query, found.reading),
  );
  return { results, readingMissing: found.readingMissing };
}

export async function searchSources(
  query: string,
  scope: SearchScope = "all",
  exact = false,
): Promise<Found> {
  if (exact) return searchExact(query, scope);
  const dated = splitYear(query);
  // A year that is part of the name ("Blade Runner 2049") is found as typed.
  let found = await ask(query, scope);
  let words = query;
  let year: number | undefined;
  const named = [...found.screen, ...found.reading].some(
    (result) => plain(result.title) === plain(query),
  );
  if (dated && !named) {
    ({ words, year } = dated);
    found = await ask(words, scope, year);
  }

  let { screen } = found;
  // "clay face" may be one word, "Clayface", which the sources won't find.
  // Tried even when something matched: "Super Girl" isn't only "Supergirl".
  const joined = joinedWords(words);
  if (joined && scope !== "read") {
    const more = await containing(joined, year);
    const exact = [...screen, ...found.reading].some(
      (result) => plain(result.title) === plain(words),
    );
    // Where the spelling as typed matched, it keeps its place and only the
    // identical joined ones are added; otherwise the joined ones lead.
    screen = exact
      ? unique([
          ...screen,
          ...more.filter((result) => plain(result.title) === plain(joined)),
        ])
      : unique([...more, ...screen]);
  }
  let note: Found["note"];
  const hit = [...screen, ...found.reading].some((result) =>
    looksFound(words, result.title),
  );
  if (!hit) {
    // Nothing like the words as typed: likely a misspelling.
    const close = scope === "read" ? [] : await closeTitles(words);
    screen = unique([...close, ...screen]);
    if (close.length || nearest(words, found.reading).length) note = "close";
  }

  // "deathnote" may be "Death Note": some sources find it as typed and some
  // don't. A title that is those letters with a space supplies the spaced
  // name, and the whole search is made again under it, so every kind of title
  // shows as it would for "death note".
  const typed = words.trim();
  if (!/\s/.test(typed) && plain(typed).length >= 5) {
    const known = [
      ...screen,
      ...found.reading,
      ...(scope === "read" ? await closeTitles(typed).catch(() => []) : []),
    ].map((result) => result.title);
    let spaced = spacedForms(typed, known)[0];
    // None known yet: the names the first letters begin may hold it.
    if (!spaced && tmdbConfigured()) {
      const begun = await searchTmdb(typed.slice(0, 5)).catch(() => []);
      spaced = spacedForms(
        typed,
        begun.map((result) => result.title),
      )[0];
    }
    if (spaced) {
      const more = await ask(spaced, scope, year).catch(() => undefined);
      if (more) {
        screen = unique([...more.screen, ...screen]);
        found.reading = unique([...more.reading, ...found.reading]);
      }
    }
  }
  let results = rankResults(words, screen, found.reading);
  if (year) {
    const dated = results.filter((result) => result.year === year);
    if (dated.length) results = dated;
    else if (results.length) note = "other-years";
  }
  return { results, readingMissing: found.readingMissing, note };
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
