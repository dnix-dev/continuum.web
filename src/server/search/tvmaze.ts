import type { MediaType, SearchResult } from "@/types/media";
import { cached } from "./cache";
import { clean, getJson, isoDate, safeImage, yearOf } from "./http";
import { rated, summary } from "./text";
import { released, type CatalogData } from "./types";

const API = "https://api.tvmaze.com";

interface Show {
  id: number;
  name?: string;
  type?: string;
  language?: string;
  premiered?: string | null;
  image?: { medium?: string } | null;
  summary?: string | null;
  genres?: string[];
  rating?: { average?: number | null };
}

interface Episode {
  id: number;
  name?: string;
  season: number;
  number: number | null;
  airdate?: string;
  runtime?: number | null;
}

const typeOf = (show: Show): MediaType =>
  show.type === "Animation" && show.language === "Japanese"
    ? "anime"
    : "series";

const common = (show: Show) => ({
  type: typeOf(show),
  title: clean(show.name, "Untitled", 300),
  year: yearOf(show.premiered),
  posterUrl: safeImage(show.image?.medium),
});

export const searchTvmaze = (query: string) =>
  cached(`tvmaze:search:${query.toLowerCase()}`, () => askTvmaze(query));

async function askTvmaze(query: string): Promise<SearchResult[]> {
  const found = await getJson<{ show: Show }[]>(
    `${API}/search/shows?q=${encodeURIComponent(query)}`,
  );
  return found.map(({ show }) => ({
    id: `tvmaze:tv:${show.id}`,
    ...common(show),
    overview: summary(show.summary),
    genres: show.genres,
    rating: rated(show.rating?.average),
  }));
}

export async function tvmazeDetails(id: string): Promise<CatalogData> {
  const [show, episodes] = await Promise.all([
    getJson<Show>(`${API}/shows/${id}`),
    // Specials are left out by default.
    getJson<Episode[]>(`${API}/shows/${id}/episodes`),
  ]);
  return {
    source: "TVMAZE",
    externalId: `tv:${id}`,
    ...common(show),
    entries: released(
      episodes.map((episode) => ({
        externalId: String(episode.id),
        title: clean(episode.name, `Episode ${episode.number}`),
        season: episode.season,
        number: episode.number ?? undefined,
        releaseDate: isoDate(episode.airdate),
        runtime: episode.runtime || undefined,
      })),
    ),
  };
}
