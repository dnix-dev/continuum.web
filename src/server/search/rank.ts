import type { SearchResult } from "@/types/media";

const plain = (title: string) =>
  title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** Takes from each list in turn. */
function alternate<T>(first: T[], second: T[]) {
  const length = Math.max(first.length, second.length);
  return Array.from({ length }, (_, i) => [first[i], second[i]])
    .flat()
    .filter((item) => item !== undefined);
}

/**
 * Titles named exactly what was typed come first, so a show and the comic it
 * came from sit together at the top. The rest follow: TV and films, then
 * comics and novels.
 */
export function rankResults(
  query: string,
  screen: SearchResult[],
  reading: SearchResult[],
) {
  const wanted = plain(query);
  const exact = (result: SearchResult) => plain(result.title) === wanted;
  const rest = (list: SearchResult[]) => list.filter((r) => !exact(r));
  return [
    ...alternate(screen.filter(exact), reading.filter(exact)),
    ...rest(screen),
    ...rest(reading),
  ];
}
