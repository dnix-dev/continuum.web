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

// The titles written into the "Sound familiar?" cards; only their covers are
// fetched. Inception, Arrival, The Hunger Games.
const FILMS = [27205, 329865, 70160];

/** The films' posters, in that order. */
export async function filmCovers(): Promise<(string | undefined)[]> {
  const found = await Promise.all(
    FILMS.map((id) => tmdbGet<Found>(`/movie/${id}`)),
  );
  return found.map((item) => toResult(item, "movie").posterUrl);
}

export async function seriesCover() {
  const found = await tmdbGet<{ results: Found[] }>(
    "/search/tv?include_adult=false&query=Maxton%20Hall",
  );
  return found.results[0]
    ? (toResult(found.results[0], "tv").posterUrl ?? null)
    : null;
}

/** The Korean series of 2016, which the "Your place stays with you" card names. */
export async function removedCover() {
  const found = await tmdbGet<{
    results: (Found & { origin_country?: string[] })[];
  }>("/search/tv?include_adult=false&first_air_date_year=2016&query=Signal");
  const show = found.results.find((item) =>
    item.origin_country?.includes("KR"),
  );
  return show ? (toResult(show, "tv").posterUrl ?? null) : null;
}
