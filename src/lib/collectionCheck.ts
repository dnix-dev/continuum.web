import type { Entry } from "@/types/media";

/** One film of a collection as TMDB lists it. */
export interface ApiFilm {
  tmdbId: number;
  title: string;
  /** ISO date, when TMDB has one. */
  releaseDate?: string;
  posterUrl?: string;
  /** A short description, for the list and grid. */
  overview?: string;
  /** Out of 10. */
  rating?: number;
}

/** What TMDB said about a collection; `found` is false for none. */
export type CollectionAnswer =
  | { found: true; name: string; films: ApiFilm[] }
  | { found: false; limited?: { wait?: number } };

const norm = (text: string) =>
  text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Your list against TMDB's. A film is missing when nothing in the list is it,
 * by TMDB's id or, for one you typed in, by the same name. A title is out of
 * date when it is tied to a film that TMDB now names differently; your own
 * renames are shown as such, and left alone unless you accept the change.
 */
export function compareCollection(entries: Entry[], films: ApiFilm[]) {
  const ids = new Set(entries.flatMap((entry) => entry.tmdbId ?? []));
  const typedNames = new Set(
    entries.filter((entry) => !entry.tmdbId).map((entry) => norm(entry.title)),
  );
  const missing = films.filter(
    (film) => !ids.has(film.tmdbId) && !typedNames.has(norm(film.title)),
  );
  const byId = new Map(films.map((film) => [film.tmdbId, film]));
  const outdated = entries.flatMap((entry) => {
    const film = entry.tmdbId ? byId.get(entry.tmdbId) : undefined;
    return film && norm(film.title) !== norm(entry.title)
      ? [{ entry, title: film.title, film }]
      : [];
  });
  return { missing, outdated };
}
