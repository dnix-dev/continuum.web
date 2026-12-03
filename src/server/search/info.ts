// Descriptions are asked for only when someone wants to read them, not stored.
import { formatDate } from "@/lib/entries";
import { duration, facts, type TitleInfo } from "@/lib/titleInfo";
import { clean, getJson, isoDate, safeImage } from "./http";
import { mangaUpdatesInfo } from "./mangaupdates";
import { IMAGE, tmdbGet } from "./tmdb";
import { released, type SourceName } from "./types";

const MAX_OVERVIEW = 2000;

type Fact = Parameters<typeof facts>[0][number];

const overview = (text: unknown) => clean(text, "", MAX_OVERVIEW) || undefined;
const day = (date: unknown) => {
  const iso = isoDate(date);
  return iso && formatDate(iso);
};
const names = (list?: { name?: string }[]) =>
  list
    ?.map((item) => clean(item.name, "", 40))
    .filter(Boolean)
    .join(", ");

export interface TmdbInfo {
  overview?: string;
  genres?: { name?: string }[];
  status?: string;
  runtime?: number | null;
  release_date?: string;
  first_air_date?: string;
  episode_run_time?: number[];
  last_episode_to_air?: { runtime?: number | null } | null;
  number_of_seasons?: number;
  number_of_episodes?: number;
  parts?: { release_date?: string | null }[];
  poster_path?: string | null;
}

export function fromTmdb(kind: string, data: TmdbInfo): TitleInfo {
  const episode =
    data.episode_run_time?.[0] ?? data.last_episode_to_air?.runtime;
  const posterUrl = data.poster_path
    ? safeImage(IMAGE + data.poster_path)
    : undefined;
  return {
    ...(posterUrl && { posterUrl }),
    overview: overview(data.overview),
    facts: facts([
      ...(kind === "movie"
        ? ([
            ["Duration", duration(data.runtime)],
            ["Released", day(data.release_date)],
          ] satisfies Fact[])
        : []),
      ...(kind === "tv"
        ? ([
            ["Episode length", duration(episode)],
            ["Seasons", data.number_of_seasons],
            ["Episodes", data.number_of_episodes],
            ["First aired", day(data.first_air_date)],
          ] satisfies Fact[])
        : []),
      // Released films only, as the collection's list shows them.
      [
        "Movies",
        data.parts &&
          released(
            data.parts.map((part) => ({
              releaseDate: part.release_date ?? undefined,
            })),
          ).length,
      ],
      ["Genres", names(data.genres)],
      ["Status", clean(data.status, "", 40)],
    ]),
  };
}

export interface TvmazeInfo {
  summary?: string | null;
  genres?: string[];
  status?: string;
  runtime?: number | null;
  averageRuntime?: number | null;
  premiered?: string | null;
}

export function fromTvmaze(data: TvmazeInfo): TitleInfo {
  // TVmaze sends a little HTML; only the words are kept.
  const words = data.summary
    ?.replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
  return {
    overview: overview(words),
    facts: facts([
      ["Episode length", duration(data.runtime ?? data.averageRuntime)],
      ["First aired", day(data.premiered)],
      ["Genres", data.genres?.join(", ")],
      ["Status", clean(data.status, "", 40)],
    ]),
  };
}

/** `externalId` is as stored, such as "movie:27205". */
export async function sourceInfo(source: SourceName, externalId: string) {
  const [kind, id] = externalId.split(":");
  if (source === "MANGAUPDATES") {
    if (kind !== "series" || !/^\d{1,15}$/.test(id)) {
      throw new Error("unknown title");
    }
    return mangaUpdatesInfo(id);
  }
  if (!/^(tv|movie|collection)$/.test(kind) || !/^\d{1,10}$/.test(id)) {
    throw new Error("unknown title");
  }
  return source === "TMDB"
    ? fromTmdb(kind, await tmdbGet<TmdbInfo>(`/${kind}/${id}`))
    : fromTvmaze(
        await getJson<TvmazeInfo>(`https://api.tvmaze.com/shows/${id}`),
      );
}
