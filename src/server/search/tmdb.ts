import { isShortRuntime } from "@/lib/shortFilm";
import type { MediaType, SearchResult } from "@/types/media";
import { clean, getJson, isoDate, safeImage, yearOf } from "./http";
import { released, type CatalogData, type CatalogEntryData } from "./types";

const API = "https://api.themoviedb.org/3";
export const IMAGE = "https://image.tmdb.org/t/p/w342";
const ANIMATION_GENRE = 16;
const SEASONS_PER_REQUEST = 20;
const MAX_SEASONS = 100;

export const tmdbConfigured = () => Boolean(process.env.TMDB_ACCESS_TOKEN);

export const tmdbGet = <T>(path: string) =>
  getJson<T>(API + path, {
    authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
  });

const poster = (path?: string | null) =>
  path ? safeImage(IMAGE + path) : undefined;

export interface Found {
  id: number;
  media_type?: string;
  name?: string;
  title?: string;
  first_air_date?: string;
  release_date?: string;
  poster_path?: string | null;
  genre_ids?: number[];
  original_language?: string;
  adult?: boolean;
}

// TMDB has no anime type: Japanese animation is the usual meaning.
const tvType = (language?: string, genres: number[] = []): MediaType =>
  language === "ja" && genres.includes(ANIMATION_GENRE) ? "anime" : "series";

export function toResult(found: Found, kind: "tv" | "movie" | "collection") {
  return {
    id: `tmdb:${kind}:${found.id}`,
    type:
      kind === "tv" ? tvType(found.original_language, found.genre_ids) : kind,
    title: clean(found.name ?? found.title, "Untitled"),
    year: yearOf(found.first_air_date ?? found.release_date),
    posterUrl: poster(found.poster_path),
  } satisfies SearchResult;
}

export async function searchTmdb(query: string): Promise<SearchResult[]> {
  const q = `?include_adult=false&query=${encodeURIComponent(query)}`;
  const [multi, collections] = await Promise.all([
    tmdbGet<{ results: Found[] }>(`/search/multi${q}`),
    tmdbGet<{ results: Found[] }>(`/search/collection${q}`),
  ]);
  const titles = multi.results.flatMap((found) =>
    !found.adult && (found.media_type === "tv" || found.media_type === "movie")
      ? [toResult(found, found.media_type)]
      : [],
  );
  const sets = collections.results
    .filter((found) => !found.adult)
    .slice(0, 3)
    .map((found) => toResult(found, "collection"));
  // The best match first, then franchises, then the rest.
  return [...titles.slice(0, 1), ...sets, ...titles.slice(1, 15)];
}

/** Films only, short ones included, for adding to a list. */
export async function searchTmdbMovies(query: string): Promise<SearchResult[]> {
  const { results } = await tmdbGet<{ results: Found[] }>(
    `/search/movie?include_adult=false&query=${encodeURIComponent(query)}`,
  );
  return results
    .filter((found) => !found.adult)
    .slice(0, 10)
    .map((found) => toResult(found, "movie"));
}

interface Episode {
  id: number;
  name?: string;
  episode_number: number;
  air_date?: string | null;
  runtime?: number | null;
}

type Show = {
  name?: string;
  first_air_date?: string;
  poster_path?: string | null;
  original_language?: string;
  genres?: { id: number }[];
  seasons?: { season_number: number }[];
} & { [season: `season/${number}`]: { episodes?: Episode[] } | undefined };

async function tvDetails(id: string): Promise<CatalogData> {
  const show = await tmdbGet<Show>(`/tv/${id}`);
  // Season 0 holds specials, which aren't part of the running order.
  const seasons = (show.seasons ?? [])
    .map((season) => season.season_number)
    .filter((number) => number > 0)
    .slice(0, MAX_SEASONS);

  const entries: CatalogEntryData[] = [];
  for (let i = 0; i < seasons.length; i += SEASONS_PER_REQUEST) {
    const batch = seasons.slice(i, i + SEASONS_PER_REQUEST);
    const wanted = batch.map((number) => `season/${number}`).join(",");
    const data = await tmdbGet<Show>(`/tv/${id}?append_to_response=${wanted}`);
    for (const season of batch) {
      for (const episode of data[`season/${season}`]?.episodes ?? []) {
        entries.push({
          externalId: String(episode.id),
          title: clean(episode.name, `Episode ${episode.episode_number}`),
          season,
          number: episode.episode_number,
          releaseDate: isoDate(episode.air_date),
          runtime: episode.runtime || undefined,
        });
      }
    }
  }

  return {
    source: "TMDB",
    externalId: `tv:${id}`,
    type: tvType(
      show.original_language,
      show.genres?.map((genre) => genre.id),
    ),
    title: clean(show.name, "Untitled", 300),
    year: yearOf(show.first_air_date),
    posterUrl: poster(show.poster_path),
    entries: released(entries),
  };
}

interface Movie {
  id: number;
  title?: string;
  release_date?: string;
  poster_path?: string | null;
  /** Minutes. Only on a film's own page, not in lists. */
  runtime?: number | null;
}

const movieEntry = (movie: Movie, number: number): CatalogEntryData => ({
  externalId: String(movie.id),
  title: clean(movie.title, "Untitled"),
  number,
  releaseDate: isoDate(movie.release_date),
  isShort: isShortRuntime(movie.runtime),
  runtime: movie.runtime || undefined,
});

/** A film's length in minutes; `undefined` if TMDB can't say. */
export const tmdbRuntime = (id: string | number) =>
  tmdbGet<Movie>(`/movie/${id}`)
    .then((movie) => movie.runtime || undefined)
    .catch(() => undefined);

async function movieDetails(id: string): Promise<CatalogData> {
  const movie = await tmdbGet<Movie>(`/movie/${id}`);
  return {
    source: "TMDB",
    externalId: `movie:${id}`,
    type: "movie",
    title: clean(movie.title, "Untitled", 300),
    year: yearOf(movie.release_date),
    posterUrl: poster(movie.poster_path),
    entries: [movieEntry(movie, 1)],
  };
}

async function collectionDetails(id: string): Promise<CatalogData> {
  const set = await tmdbGet<{
    name?: string;
    poster_path?: string | null;
    parts?: Movie[];
  }>(`/collection/${id}`);
  const parts = (set.parts ?? []).toSorted((a, b) =>
    // Films without a date go last.
    (a.release_date || "9999").localeCompare(b.release_date || "9999"),
  );
  // One more request per film: the list has no running times.
  const entries = await Promise.all(
    released(parts.map((part, i) => movieEntry(part, i + 1))).map(
      async (entry) => {
        const runtime = await tmdbRuntime(entry.externalId);
        return { ...entry, runtime, isShort: isShortRuntime(runtime) };
      },
    ),
  );
  return {
    source: "TMDB",
    externalId: `collection:${id}`,
    type: "collection",
    title: clean(set.name, "Untitled", 300),
    year: yearOf(parts[0]?.release_date),
    posterUrl: poster(set.poster_path),
    entries,
  };
}

export function tmdbDetails(kind: string, id: string) {
  if (kind === "tv") return tvDetails(id);
  if (kind === "movie") return movieDetails(id);
  return collectionDetails(id);
}
