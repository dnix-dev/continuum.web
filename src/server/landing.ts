// The landing page's content: public rankings only, never anything from a
// user's library.
import { LANDING_FALLBACK, type LandingData } from "@/lib/landingData";
import { mixSlides } from "@/lib/landingMix";
import { tmdbConfigured } from "@/server/search/tmdb";
import {
  adaptationPoster,
  previewEpisodes,
  trendingReleasedMovies,
  trendingTitles,
} from "@/server/search/trending";
import {
  previewChapters,
  trendingReading,
} from "@/server/search/trendingReading";

const KEEP_MS = 3_600_000;
const RETRY_MS = 60_000; // after a failure
const WAIT_MS = 4000; // the page never waits longer than this
// MangaUpdates takes one request a second; the rest of the page isn't held up
// for it. A late answer is remembered, so the next build has it.
const READING_MS = 3500;

const within = <T>(work: Promise<T>, ms: number, otherwise: T) =>
  Promise.race([
    work,
    new Promise<T>((resolve) => setTimeout(() => resolve(otherwise), ms)),
  ]);

async function build(): Promise<{ data: LandingData; complete: boolean }> {
  const fromReading = <T>(work: Promise<T>, otherwise: T) =>
    within(
      work.catch((error: Error) => {
        console.error("Popular reading failed:", error.message);
        return otherwise;
      }),
      READING_MS,
      otherwise,
    );
  const reading = fromReading(trendingReading(), []);
  const comic = fromReading(previewChapters(), null);
  if (!tmdbConfigured()) {
    const trending = await reading;
    const chapters = (await comic) ?? LANDING_FALLBACK.chapters;
    return {
      data: { ...LANDING_FALLBACK, trending, chapters },
      complete: false,
    };
  }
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

  const [pages, chapters] = await Promise.all([reading, comic]);
  return {
    data: {
      trending: mixSlides(trending ?? [], pages),
      episodes: episodes ?? LANDING_FALLBACK.episodes,
      movies: movies?.length ? movies : LANDING_FALLBACK.movies,
      // Until MangaUpdates answers, the stand-in with its anime's poster.
      chapters: chapters ?? {
        ...LANDING_FALLBACK.chapters,
        posterUrl: chapterPoster ?? undefined,
      },
    },
    complete: Boolean(
      trending?.length &&
      pages.length &&
      chapters &&
      episodes &&
      movies?.length,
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
