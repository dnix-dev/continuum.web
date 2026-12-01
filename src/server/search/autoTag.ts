// A starting tag for searched dramas. The user can change or remove it.
import { tmdbGet } from "./tmdb";

const DRAMA_GENRE = 18;
const ANIMATION_GENRE = 16;
const DRAMA_TAGS: Record<string, string> = {
  KR: "K-Drama",
  CN: "C-Drama",
  JP: "J-Drama",
  TH: "Thai Drama",
};

export interface ShowOrigin {
  origin_country?: string[];
  genres?: { id: number }[];
}

export function dramaTag({ origin_country, genres = [] }: ShowOrigin) {
  const ids = genres.map((genre) => genre.id);
  if (!ids.includes(DRAMA_GENRE) || ids.includes(ANIMATION_GENRE)) return;
  // The first country listed, so co-productions aren't guessed at.
  return DRAMA_TAGS[origin_country?.[0] ?? ""];
}

/** The tag for a search result; none if it can't be told. */
export async function tagForResult(resultId: string) {
  const id = /^tmdb:tv:(\d{1,10})$/.exec(resultId)?.[1];
  if (!id) return;
  try {
    return dramaTag(await tmdbGet<ShowOrigin>(`/tv/${id}`));
  } catch (error) {
    // A missing tag must never stop the title being added.
    console.error("Tag lookup failed:", (error as Error).message);
  }
}
