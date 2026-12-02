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
        total: entries.length,
        lastEntry: { ...entries[index - 1], id: "last", watched: true },
        nextEntry: { ...entries[index], id: "next", watched: false },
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

// Long out and widely known: films someone could well have finished long ago
// and lost the name of. Inception, Arrival, The Hunger Games.
const CLASSICS = [27205, 329865, 70160];

/** Those films, with their posters, for the "What was that movie?" preview. */
export async function classicMovies() {
  const found = await Promise.all(
    CLASSICS.map((id) => tmdbGet<Found>(`/movie/${id}`)),
  );
  return found
    .map((item) => toResult(item, "movie"))
    .filter((result) => result.posterUrl);
}

// Shows tried for the episode preview; a new one may have no episode names.
const TRIES = 5;

/**
 * Three episodes from a popular series, for the "What episode was I on?"
 * preview. Not the one the slider leads with.
 */
export async function previewEpisodes() {
  const pages = await list("tv");
  const series = ranked(
    pages.filter((show) => !show.genre_ids?.includes(ANIMATION_GENRE)),
    "tv",
  ).filter((show) => show.released);
  for (const show of series.slice(1, 1 + TRIES)) {
    const { entries } = await tmdbDetails("tv", show.id.split(":")[2]);
    const named = entries.filter((entry) => !/^Episode \d+$/.test(entry.title));
    // The latest season with three episodes to show.
    const season = named
      .map((entry) => entry.season)
      .reverse()
      .find((n) => named.filter((entry) => entry.season === n).length >= 3);
    if (season === undefined) continue;
    return {
      show: `${show.title} · Season ${season}`,
      titles: named
        .filter((entry) => entry.season === season)
        .slice(0, 3)
        .map((entry) => `${entry.number}. ${entry.title}`),
      posterUrl: show.posterUrl,
    };
  }
  return null;
}

/**
 * Artwork for the chapter preview's stand-in. TMDB has no comics, so this is the
 * poster of the anime made from the same story.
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
