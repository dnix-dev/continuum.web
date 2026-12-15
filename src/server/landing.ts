// The landing page's content: public rankings only, never anything from a
// user's library.
import { unstable_cache } from "next/cache";
import { after } from "next/server";
import type { LandingData } from "@/lib/landingData";
import { FALLBACK_TRENDING } from "@/lib/landingFallback";
import { mixSlides } from "@/lib/landingMix";
import { tmdbConfigured } from "@/server/search/tmdb";
import {
  filmCovers,
  removedCover,
  removedSeries,
  sampleCollection,
  sampleFilms,
  sampleSeries,
  seriesCover,
  trendingTitles,
} from "@/server/search/trending";
import {
  readerCover,
  sampleReader,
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
function source<T>(name: string, ask: (country?: string) => Promise<T>) {
  // `country` makes one kept answer for each, so a visitor sees their own.
  return async (otherwise: T, country?: string): Promise<T> => {
    const kept = unstable_cache(
      async () => {
        const value = await ask(country);
        if (!hasContent(value)) throw new Error("nothing came back");
        return value;
      },
      ["landing", name, country ?? "world"],
      { revalidate: KEEP_SECONDS },
    );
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

const isWatching = (title: { type: string }) =>
  ["movie", "series", "anime"].includes(title.type);

const watching = source("watching-4", trendingTitles);
const reading = source("reading-3", trendingReading);
const films = source("sample-films", filmCovers);
const series = source("sample-series", seriesCover);
const reader = source("sample-reader", readerCover);
const sample = source("sample-card-series-5", sampleSeries);
const filmCard = source("sample-card-films-2", sampleFilms);
const collectionCard = source("sample-collection", sampleCollection);
const readerCard = source("sample-card-reader", sampleReader);
const removedCard = source("sample-card-removed-2", removedSeries);
const removed = source("sample-removed", removedCover);

/**
 * `country` (two letters) shows what is popular there: the slider and the
 * sample series. Readers' lists and the covers are the same for everyone.
 */
export async function landingData(country?: string): Promise<LandingData> {
  const tmdb = tmdbConfigured();
  const [
    screen,
    pages,
    filmPosters,
    seriesPoster,
    readerPoster,
    removedPoster,
    sampleCard,
    filmsCard,
    readerPick,
    removedPick,
    collectionPick,
  ] = await Promise.all([
    tmdb ? watching([], country) : [],
    reading([], country),
    tmdb ? films([]) : [],
    tmdb ? series(null) : null,
    reader(null),
    tmdb ? removed(null) : null,
    tmdb ? sample(null, country) : null,
    tmdb ? filmCard([], country) : [],
    readerCard(null, country),
    tmdb ? removedCard(null, country) : null,
    tmdb ? collectionCard(null, country) : null,
  ]);

  return {
    series: sampleCard ?? undefined,
    films: filmsCard.length ? filmsCard : undefined,
    reader: readerPick ?? undefined,
    removed: removedPick ?? undefined,
    collection: collectionPick ?? undefined,
    // Never short: well-known titles fill in what couldn't be fetched, after
    // the real ones, so a failing source leaves the slider whole.
    trending: mixSlides(
      [...screen, ...FALLBACK_TRENDING.filter(isWatching)],
      [...pages, ...FALLBACK_TRENDING.filter((title) => !isWatching(title))],
    ),
    covers: {
      series: seriesPoster ?? undefined,
      reader: readerPoster ?? undefined,
      films: filmPosters,
      removed: removedPoster ?? undefined,
    },
  };
}
