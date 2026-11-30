// The landing page's content: public rankings only, never anything from a
// user's library.
import { LANDING_FALLBACK, type LandingData } from "@/lib/landingData";
import { tmdbConfigured } from "@/server/search/tmdb";
import {
  adaptationPoster,
  previewEpisodes,
  trendingReleasedMovies,
  trendingTitles,
} from "@/server/search/trending";

const KEEP_MS = 3_600_000;
const RETRY_MS = 60_000; // after a failure
const WAIT_MS = 4000; // the page never waits longer than this

async function build(): Promise<{ data: LandingData; complete: boolean }> {
  if (!tmdbConfigured()) return { data: LANDING_FALLBACK, complete: false };
  const results = await Promise.allSettled([
    trendingTitles(),
    previewEpisodes(),
    trendingReleasedMovies(3),
    adaptationPoster("Solo Leveling"),
  ]);
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Trending failed:", (result.reason as Error).message);
    }
  }
  const [trending, episodes, movies, chapterPoster] = results.map((result) =>
    result.status === "fulfilled" ? result.value : null,
  ) as [
    LandingData["trending"] | null,
    LandingData["episodes"] | null,
    LandingData["movies"] | null,
    string | null,
  ];

  return {
    data: {
      trending: trending ?? [],
      episodes: episodes ?? LANDING_FALLBACK.episodes,
      movies: movies?.length ? movies : LANDING_FALLBACK.movies,
      chapterPosterUrl: chapterPoster ?? undefined,
    },
    complete: Boolean(
      trending?.length && episodes && movies?.length && chapterPoster,
    ),
  };
}

let cache: { data: LandingData; until: number } | undefined;
let building: Promise<LandingData> | undefined;

/** Cached, so visitors don't each cause calls to the source. */
export async function landingData(): Promise<LandingData> {
  if (cache && Date.now() < cache.until) return cache.data;
  building ??= build()
    .then(({ data, complete }) => {
      cache = { data, until: Date.now() + (complete ? KEEP_MS : RETRY_MS) };
      return data;
    })
    .catch((error) => {
      console.error("Landing data failed:", (error as Error).message);
      return LANDING_FALLBACK;
    })
    .finally(() => (building = undefined));

  // Older data beats a slow page; the build carries on for the next visitor.
  const meanwhile = new Promise<LandingData>((resolve) =>
    setTimeout(() => resolve(cache?.data ?? LANDING_FALLBACK), WAIT_MS),
  );
  return Promise.race([building, meanwhile]);
}
