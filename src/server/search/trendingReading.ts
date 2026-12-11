// Popular comics and novels for the public landing page.
import type { TrendingTitle } from "@/lib/landingData";
import {
  mangaUpdatesDetails,
  popularSeries,
  searchMangaUpdates,
  toSeries,
  type Series,
} from "./mangaupdates";

const LEFT_UNREAD = 5;

// Stricter than search: this page is seen by anyone.
const NOT_FOR_FRONT_PAGE = new Set(["Ecchi", "Mature", "Lolicon", "Shotacon"]);

/**
 * The first suitable title of a type: known well enough to be judged by others,
 * with a cover, and nothing for adults.
 */
export function pickPopular(
  list: Series[],
  type: TrendingTitle["type"],
  minVotes: number,
): TrendingTitle | undefined {
  for (const series of list) {
    const found = toSeries(series);
    if (found?.type !== type || !found.posterUrl) continue;
    if ((series.rating_votes ?? 0) < minVotes) continue;
    const mature = series.genres?.some(({ genre }) =>
      NOT_FOR_FRONT_PAGE.has(genre ?? ""),
    );
    if (mature) continue;
    return {
      ...found,
      id: `mangaupdates:series:${series.series_id}`,
      posterUrl: found.posterUrl,
      released: true,
    };
  }
}

/** "Continue from" a few chapters before the latest. */
async function withPlace(title: TrendingTitle): Promise<TrendingTitle> {
  try {
    const { entries } = await mangaUpdatesDetails(title.id.split(":")[2]);
    if (entries.length <= LEFT_UNREAD) return title;
    const index = entries.length - LEFT_UNREAD;
    return {
      ...title,
      place: {
        next: `Chapter ${entries.length - LEFT_UNREAD + 1}`,
        unwatched: LEFT_UNREAD,
        total: entries.length,
        lastEntry:
          index > 0
            ? { ...entries[index - 1], id: "last", watched: true }
            : undefined,
        nextEntry: { ...entries[index], id: "next", watched: false },
      },
    };
  } catch {
    // The slide still works without it.
    return title;
  }
}

/** This week's popular manga, manhwa and novel, those that can be found. */
export async function trendingReading(): Promise<TrendingTitle[]> {
  // Novels rarely rank among everything, so they're asked for on their own.
  const [all, novels] = await Promise.all([
    popularSeries(),
    popularSeries("Novel"),
  ]);
  const manga = pickPopular(all, "manga", 50);
  const manhwa =
    pickPopular(all, "manhwa", 50) ?? pickPopular(all, "manhua", 50);
  const novel = pickPopular(novels, "novel", 20);
  return [manga, manhwa && (await withPlace(manhwa)), novel].filter(
    (title) => title !== undefined,
  );
}

/** The cover for the sample manhwa of the "Sound familiar?" cards. */
export async function readerCover() {
  const found = await searchMangaUpdates("Omniscient Reader");
  return (
    found.find((result) => result.type === "manhwa" && result.posterUrl)
      ?.posterUrl ?? null
  );
}
