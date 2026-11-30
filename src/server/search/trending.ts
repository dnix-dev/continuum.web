// What's ranked highest on TMDB this week, for the public landing page.
import { entryLabel } from "@/lib/entries";
import type { TrendingTitle } from "@/lib/landingData";
import { isoDate } from "./http";
import { tmdbDetails, tmdbGet, toResult, type Found } from "./tmdb";

const SLIDES = 6;
const ANIMATION_GENRE = 16;
const LEFT_UNWATCHED = 5;

/** "Continue from" a few episodes before the latest one that is out. */
async function withPlace(title: TrendingTitle): Promise<TrendingTitle> {
  if (title.type === "movie" || !title.released) return title;
  try {
    const { entries } = await tmdbDetails("tv", title.id.split(":")[2]);
    if (entries.length < 2) return title;
    const index = Math.max(1, entries.length - LEFT_UNWATCHED);
    const next = { ...entries[index], id: "", watched: false };
    return {
      ...title,
      place: {
        next: entryLabel(title.type, next),
        unwatched: entries.length - index,
      },
    };
  } catch {
    // The slide still works without it.
    return title;
  }
}

const list = async (kind: "tv" | "movie", page = 1) =>
  (
    await tmdbGet<{ results: Found[] }>(`/trending/${kind}/week?page=${page}`)
  ).results
    // A poster is required, and adult titles never appear.
    .filter((found) => found.poster_path && !found.adult);

/** One kind's titles, in the order this week's list gives them. */
const ranked = (found: Found[], kind: "tv" | "movie"): TrendingTitle[] => {
  const today = new Date().toISOString().slice(0, 10);
  return found.flatMap((item) => {
    const result = toResult(item, kind);
    const date = isoDate(item.release_date ?? item.first_air_date);
    return result.posterUrl
      ? [
          {
            ...result,
            posterUrl: result.posterUrl,
            released: Boolean(date && date <= today),
          },
        ]
      : [];
  });
};

/** A mix for the slider: movie, TV series, anime, and round again. */
export async function trendingTitles(): Promise<TrendingTitle[]> {
  // Anime is a small share of TV, so a few pages are needed to find some.
  const [movies, ...pages] = await Promise.all([
    list("movie"),
    list("tv", 1),
    list("tv", 2),
    list("tv", 3),
  ]);
  const shows = ranked(pages.flat(), "tv");
  const anime = shows.filter((show) => show.type === "anime");
  // Other animation isn't counted as either.
  const series = pages
    .flat()
    .filter((show) => !show.genre_ids?.includes(ANIMATION_GENRE));

  const kinds = [ranked(movies, "movie"), ranked(series, "tv"), anime];
  const mix: TrendingTitle[] = [];
  for (let round = 0; mix.length < SLIDES && round < SLIDES; round++) {
    for (const kind of kinds) {
      if (kind[round] && mix.length < SLIDES) mix.push(kind[round]);
    }
  }
  return Promise.all(mix.map(withPlace));
}

/** Top films that are already out, so "watched" makes sense. */
export async function trendingReleasedMovies(count: number) {
  const today = new Date().toISOString().slice(0, 10);
  return (await list("movie"))
    .filter((item) => (isoDate(item.release_date) ?? "9999") <= today)
    .map((item) => toResult(item, "movie"))
    .filter((result) => result.posterUrl)
    .slice(0, count);
}

/** The first three episodes of Game of Thrones season 2, for the preview. */
export async function previewEpisodes() {
  const [show, season] = await Promise.all([
    tmdbGet<Found>("/tv/1399"),
    tmdbGet<{ episodes?: { name?: string }[] }>("/tv/1399/season/2"),
  ]);
  const names = (season.episodes ?? []).slice(0, 3).map((e) => e.name);
  if (names.length < 3 || !names.every(Boolean)) return null;
  return {
    show: "Game of Thrones · Season 2",
    titles: names.map((name, i) => `${i + 1}. ${name!.slice(0, 160)}`),
    posterUrl: toResult(show, "tv").posterUrl,
  };
}

/**
 * Artwork for the chapter preview. TMDB has no comics, so this is the poster of
 * the anime made from the same story.
 */
export async function adaptationPoster(title: string) {
  const found = await tmdbGet<{ results: Found[] }>(
    `/search/tv?include_adult=false&query=${encodeURIComponent(title)}`,
  );
  const show = found.results
    .map((item) => toResult(item, "tv"))
    .find((result) => result.type === "anime" && result.title === title);
  return show?.posterUrl ?? null;
}
