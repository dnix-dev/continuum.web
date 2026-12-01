// What a search looks through, chosen before typing. It decides which sources
// are asked.
export const SEARCH_SCOPES = [
  { value: "all", label: "All" },
  { value: "watch", label: "Watch" },
  { value: "read", label: "Read" },
] as const;

/** What can be typed in each, for the box's hint and the empty screen. */
export const SCOPE_HINTS = {
  all: {
    box: "Find TV, movies, anime, manga",
    kinds: "a TV series, movie, anime, manga or novel",
  },
  watch: {
    box: "Find TV, movies, anime",
    kinds: "a TV series, movie or anime",
  },
  read: {
    box: "Find manga, manhwa, novels",
    kinds: "a manga, manhwa, manhua or Asian novel",
  },
};

export type SearchScope = (typeof SEARCH_SCOPES)[number]["value"];

/** Anything unrecognised means everything. */
export const parseScope = (value: unknown): SearchScope =>
  SEARCH_SCOPES.find((scope) => scope.value === value)?.value ?? "all";
