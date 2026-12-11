// Second looks for a search that didn't find what was typed.
import { CLOSE, closeWords, similarity, spellingTries } from "@/lib/titleMatch";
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
