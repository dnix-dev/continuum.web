import { plain, similarity } from "@/lib/titleMatch";
import type { SearchResult } from "@/types/media";

const NEARLY = 0.85;

/** Takes from each list in turn. */
function alternate<T>(first: T[], second: T[]) {
  const length = Math.max(first.length, second.length);
  return Array.from({ length }, (_, i) => [first[i], second[i]])
    .flat()
    .filter((item) => item !== undefined);
}

/**
 * Titles named exactly what was typed come first, so a show and the comic it
 * came from sit together at the top, then those a letter or so off. The rest
 * follow: TV and films, then comics and novels.
 */
export function rankResults(
  query: string,
  screen: SearchResult[],
  reading: SearchResult[],
) {
  const wanted = plain(query);
  // 2 is identical, 1 nearly so.
  const tier = (result: SearchResult) =>
    plain(result.title) === wanted
      ? 2
      : similarity(query, result.title) >= NEARLY
        ? 1
        : 0;
  const of = (list: SearchResult[], level: number) =>
    list.filter((result) => tier(result) === level);
  return [
    ...alternate(of(screen, 2), of(reading, 2)),
    ...alternate(of(screen, 1), of(reading, 1)),
    ...of(screen, 0),
    ...of(reading, 0),
  ];
}
