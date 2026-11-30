import { dummySearchResults } from "@/data/dummy";

const IGNORED = new Set(["the", "and"]);

/** Matches titles containing any word of three letters or more from the query. */
export function searchDummy(query: string) {
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !IGNORED.has(word));
  return dummySearchResults.filter((result) =>
    words.some((word) => result.title.toLowerCase().includes(word)),
  );
}
