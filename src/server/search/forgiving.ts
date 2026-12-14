// Second looks for a search that didn't find what was typed.
import {
  CLOSE,
  closeWords,
  joinedWords,
  plain,
  similarity,
  spellingTries,
} from "@/lib/titleMatch";
import type { SearchResult } from "@/types/media";
import { searchTmdb, tmdbConfigured } from "./tmdb";
import { searchTvmaze } from "./tvmaze";

/** The same title from two places is listed once. */
export function unique(results: SearchResult[]) {
  const seen = new Set<string>();
  return results.filter((result) => {
    const key = `${result.type}|${result.title.toLowerCase()}|${result.year}`;
    if (seen.has(result.id) || seen.has(key)) return false;
    seen.add(result.id).add(key);
    return true;
  });
}

/** Those near enough to the typed words, nearest first. */
export const nearest = (query: string, results: SearchResult[]) =>
  results
    .map((result) => ({
      result,
      // Whole-title likeness, or every typed word found in it nearly spelt
      // ("dinsaur" finds "The Good Dinosaur").
      score: Math.max(
        similarity(query, result.title),
        closeWords(query, result.title) ? CLOSE + 0.05 : 0,
      ),
    }))
    .filter(({ score }) => score >= CLOSE)
    .sort((a, b) => b.score - a.score)
    .map(({ result }) => result);

/** TV and films with a name close to a misspelled one. */
export async function closeTitles(query: string) {
  const answers = await Promise.allSettled([
    // TVmaze puts up with typos by itself; TMDB needs the help.
    searchTvmaze(query),
    ...(tmdbConfigured() ? spellingTries(query).map(searchTmdb) : []),
  ]);
  const [tvmaze, ...tmdb] = answers.map((answer) =>
    answer.status === "fulfilled" ? answer.value : [],
  );
  // TMDB first, so its copy of a show is the one kept.
  return nearest(query, unique([...tmdb.flat(), ...tvmaze]));
}

/**
 * A search that also tries the typed words in other spacing, for a source that
 * matches words as given: "death note" as "deathnote", and "deathnote" by its
 * first letters ("death"), keeping what really holds the typed letters. Asked
 * again only when the first answer has nothing that does (`matches`), or, with
 * no `matches`, nothing at all.
 */
export async function loosely<T>(
  term: string,
  search: (query: string) => Promise<T[]>,
  options: { matches?: (item: T) => boolean; key?: (item: T) => string } = {},
) {
  const { matches, key } = options;
  const first = await search(term);
  if (matches ? first.some(matches) : first.length) return first;

  const typed = term.trim();
  const tries = new Set<string>();
  const joined = joinedWords(typed);
  if (joined) tries.add(joined);
  // One long word may be two: its start finds the names it begins.
  if (!/\s/.test(typed) && plain(typed).length >= 6)
    tries.add(typed.slice(0, 5));
  const asked = await Promise.all(
    [...tries].map((query) => search(query).catch(() => [] as T[])),
  );
  const extra = asked.flat().filter((item) => !matches || matches(item));
  const all = [...extra, ...first];
  if (!key) return all;
  const seen = new Set<string>();
  return all.filter((item) => !seen.has(key(item)) && seen.add(key(item)));
}
