/** The kinds a film can be saved as, as the entry rows name them. */
export const FILM_KINDS = [
  { value: "movie", label: "Movie" },
  { value: "short", label: "Short film" },
  { value: "special", label: "Special" },
] as const;

export type FilmKind = (typeof FILM_KINDS)[number]["value"];

/** The flags a film of the chosen kind is saved with. */
export const filmKindDetails = (kind: FilmKind) => ({
  isShort: kind === "short",
  isSpecial: kind === "special",
});
