// Popular comics and novels for the public landing page.
import type { TrendingTitle } from "@/lib/landingData";
import {
  mangaUpdatesDetails,
  popularSeries,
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

const MIN_CHAPTERS = 30;
const TRIES = 3;

/**
 * A popular comic with its chapter count, for the "Which chapter did I stop
 * at?" preview. Not one the slider shows.
 */
export async function previewChapters() {
  const all = await popularSeries();
  let list = all.filter(
    (series) =>
      series.series_id !== Number(idOf(pickPopular(all, "manhwa", 50))) &&
      series.series_id !== Number(idOf(pickPopular(all, "manga", 50))),
  );
  for (let tried = 0; tried < TRIES; tried++) {
    const title =
      pickPopular(list, "manhwa", 50) ?? pickPopular(list, "manga", 50);
    if (!title) break;
    const { entries } = await mangaUpdatesDetails(idOf(title)!);
    if (entries.length >= MIN_CHAPTERS) {
      const { type, posterUrl } = title;
      return { title: title.title, type, posterUrl, total: entries.length };
    }
    list = list.filter((series) => series.series_id !== Number(idOf(title)));
  }
  return null;
}

const idOf = (title?: TrendingTitle) => title?.id.split(":")[2];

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
