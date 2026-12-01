// The landing page's content: public rankings only, never anything from a
// user's library.
import { unstable_cache } from "next/cache";
import { after } from "next/server";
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

const KEEP_SECONDS = 3600;
const WAIT_MS = 4000; // the page never waits longer than this

const hasContent = (value: unknown) =>
  Array.isArray(value) ? value.length > 0 : Boolean(value);

/**
 * A source's answer, kept for an hour in Next's cache, which every server of a
 * deployment shares. An empty or failed answer isn't kept, so the next visit
 * asks again.
 */
function source<T>(name: string, ask: () => Promise<T>) {
  const kept = unstable_cache(
    async () => {
      const value = await ask();
      if (!hasContent(value)) throw new Error("nothing came back");
      return value;
    },
    ["landing", name],
    { revalidate: KEEP_SECONDS },
  );

  return async (otherwise: T): Promise<T> => {
    const work = kept().catch((error: Error) => {
      console.error(`Landing ${name} failed:`, error.message);
      return otherwise;
    });
    // A slow answer is still kept for the next visitor.
    after(() => work);
    let timer: ReturnType<typeof setTimeout>;
    const late = new Promise<T>((resolve) => {
      timer = setTimeout(() => resolve(otherwise), WAIT_MS);
    });
    return Promise.race([work, late]).finally(() => clearTimeout(timer));
  };
}

const watching = source("watching", trendingTitles);
const reading = source("reading", trendingReading);
const episodes = source("episodes", previewEpisodes);
const movies = source("movies", () => trendingReleasedMovies(3));
const comic = source("comic", previewChapters);
// The chapter preview's stand-in poster.
const standIn = source("stand-in", () => adaptationPoster("Solo Leveling"));

export async function landingData(): Promise<LandingData> {
  const tmdb = tmdbConfigured();
  const [screen, pages, series, films, chapters, poster] = await Promise.all([
    tmdb ? watching([]) : [],
    reading([]),
    tmdb ? episodes(null) : null,
    tmdb ? movies([]) : [],
    comic(null),
    tmdb ? standIn(null) : null,
  ]);

  return {
    trending: mixSlides(screen, pages),
    episodes: series ?? LANDING_FALLBACK.episodes,
    movies: films.length ? films : LANDING_FALLBACK.movies,
    // Until MangaUpdates answers, the stand-in with its anime's poster.
    chapters: chapters ?? {
      ...LANDING_FALLBACK.chapters,
      posterUrl: poster ?? undefined,
    },
  };
}
