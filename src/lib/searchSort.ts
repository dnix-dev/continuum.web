import type { SearchResult } from "@/types/media";

export type SearchSort =
  "best" | "az" | "za" | "year-new" | "year-old" | "rating";

const byName = (a: SearchResult, b: SearchResult) =>
  a.title.localeCompare(b.title, undefined, {
    sensitivity: "base",
    numeric: true,
  });

/** Results with no year or rating go last, whichever way the others run. */
const byNumber =
  (value: (result: SearchResult) => number | undefined, direction: 1 | -1) =>
  (a: SearchResult, b: SearchResult) => {
    const [x, y] = [value(a), value(b)];
    if (x === undefined || y === undefined)
      return Number(x === undefined) - Number(y === undefined);
    return (x - y) * direction || byName(a, b);
  };

/**
 * The results in the chosen order. "best" leaves them as the search ranked
 * them (closest to what was typed first); the original list is left as it was.
 */
export function sortResults(results: SearchResult[], sort: SearchSort) {
  switch (sort) {
    case "best":
      return results;
    case "az":
      return results.toSorted(byName);
    case "za":
      return results.toSorted((a, b) => byName(b, a));
    case "year-new":
      return results.toSorted(byNumber((r) => r.year, -1));
    case "year-old":
      return results.toSorted(byNumber((r) => r.year, 1));
    case "rating":
      return results.toSorted(byNumber((r) => r.rating, -1));
  }
}
