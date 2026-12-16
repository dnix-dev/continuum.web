import type { Entry, MediaItem } from "@/types/media";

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

/** A movie title's TMDB id: from where it was found, or from its film. */
function movieTmdbId(movie: MediaItem) {
  const fromSource = /^tmdb:movie:(\d+)$/.exec(movie.sourceId ?? "")?.[1];
  return fromSource ? Number(fromSource) : movie.entries[0]?.tmdbId;
}

/**
 * The same film listed elsewhere, as a movie or inside a collection, whose
 * progress is kept with this one's. By TMDB's id only: a shared name is not
 * enough to change what someone has watched.
 */
export function filmCopies(items: MediaItem[], itemId: string, entry: Entry) {
  const filmId = (item: MediaItem, film: Entry) =>
    item.type === "movie"
      ? movieTmdbId(item)
      : item.type === "collection"
        ? film.tmdbId
        : undefined;
  const source = items.find((item) => item.id === itemId);
  const tmdbId = source && filmId(source, entry);
  if (!tmdbId) return [];
  return items.flatMap((item) =>
    item.entries
      .filter((film) => film.id !== entry.id && filmId(item, film) === tmdbId)
      .map((film) => ({ item, entry: film })),
  );
}

/**
 * The movies that are also a film of a collection listed beside them, by movie
 * id, with the collections' names. TMDB's id decides where both have one;
 * otherwise (a film typed in) the same name, and the same year when both say.
 */
export function moviesInCollections(items: MediaItem[]) {
  const collections = items.filter((item) => item.type === "collection");
  const found = new Map<string, string[]>();
  for (const movie of items) {
    if (movie.type !== "movie") continue;
    const tmdbId = movieTmdbId(movie);
    const names = collections
      .filter((collection) =>
        collection.entries.some((film) => {
          if (tmdbId && film.tmdbId) return tmdbId === film.tmdbId;
          const year = Number(film.releaseDate?.slice(0, 4));
          return (
            norm(film.title) === norm(movie.title) &&
            (!year || !movie.year || year === movie.year)
          );
        }),
      )
      .map((collection) => collection.title);
    if (names.length) found.set(movie.id, names);
  }
  return found;
}

/** "Alien (1979)", or the title alone when the year isn't known. */
export const withYear = ({ title, year }: MediaItem) =>
  year ? `${title} (${year})` : title;

/** What ties a title of a list to another that doubles a film. */
export type Relation =
  { kind: "also"; names: string } | { kind: "includes"; titles: MediaItem[] };

/**
 * The ties among a list's titles, by id: a movie names the collections holding
 * it, and each collection has those movies.
 */
export function relations(items: MediaItem[]) {
  const held = moviesInCollections(items);
  const found = new Map<string, Relation>(
    [...held].map(([id, names]) => [
      id,
      { kind: "also", names: names.join(", ") },
    ]),
  );
  const movies = items.filter((item) => held.has(item.id));
  for (const collection of items) {
    if (collection.type !== "collection") continue;
    const titles = movies.filter(
      (movie) => moviesInCollections([collection, movie]).size,
    );
    if (titles.length) found.set(collection.id, { kind: "includes", titles });
  }
  return found;
}

/**
 * What a change to a film does to another listing of it, or nothing when that
 * copy stays as it is. A copy you watched is never turned into a skip, and
 * unmarking a watched film leaves a skipped copy skipped.
 */
export function copyChange(was: Entry, state: Entry, copy: Entry) {
  const marked = state.watched || state.skipped;
  if (marked) {
    if (copy.watched || (state.skipped && copy.skipped)) return undefined;
  } else if (was.skipped ? !copy.skipped : !copy.watched) {
    return undefined;
  }
  return {
    ...copy,
    watched: state.watched,
    skipped: state.skipped,
    watchedAt: state.watchedAt,
    position: state.watched ? undefined : copy.position,
    positionAt: state.watched ? undefined : copy.positionAt,
  };
}
