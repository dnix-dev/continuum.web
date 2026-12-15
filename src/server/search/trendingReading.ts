// Popular comics and novels for the public landing page.
import type { SampleReader, TrendingTitle } from "@/lib/landingData";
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

// What a country reads most: Korea manhwa, Japan manga, China manhua.
const FAVOURITE: Record<string, TrendingTitle["type"]> = {
  KR: "manhwa",
  JP: "manga",
  CN: "manhua",
  TW: "manhua",
  HK: "manhua",
};

/**
 * This week's popular manga, manhwa and novel, those that can be found. For a
 * country, the kind it reads most comes first.
 */
export async function trendingReading(
  country?: string,
): Promise<TrendingTitle[]> {
  // Novels rarely rank among everything, so they're asked for on their own.
  const [all, novels] = await Promise.all([
    popularSeries(),
    popularSeries("Novel"),
  ]);
  const favourite = country ? FAVOURITE[country] : undefined;
  const manga = pickPopular(all, "manga", 50);
  const manhwa =
    favourite === "manhua"
      ? (pickPopular(all, "manhua", 50) ?? pickPopular(all, "manhwa", 50))
      : (pickPopular(all, "manhwa", 50) ?? pickPopular(all, "manhua", 50));
  const novel = pickPopular(novels, "novel", 20);
  const comics = [manga, manhwa && (await withPlace(manhwa))];
  // The slider takes them in this order, so the favourite goes first.
  if (favourite === "manhwa" || favourite === "manhua") comics.reverse();
  return [...comics, novel].filter((title) => title !== undefined);
}

/**
 * A comic for the "Which chapter did I stop at?" card: what the country reads
 * most (manhwa unless it is Japan), with its real chapter count.
 */
export async function sampleReader(
  country?: string,
): Promise<SampleReader | null> {
  const favourite = (country && FAVOURITE[country]) || "manhwa";
  const all = await popularSeries();
  const order: TrendingTitle["type"][] =
    favourite === "manga"
      ? ["manga", "manhwa", "manhua"]
      : favourite === "manhua"
        ? ["manhua", "manhwa", "manga"]
        : ["manhwa", "manhua", "manga"];
  for (const type of order) {
    const title = pickPopular(all, type, 50);
    if (!title) continue;
    try {
      const { entries } = await mangaUpdatesDetails(title.id.split(":")[2]);
      if (entries.length < 30) continue;
      return {
        title: title.title,
        type: title.type,
        poster: title.posterUrl,
        total: entries.length,
        done: Math.floor(entries.length * 0.7),
      };
    } catch {
      // Try the next kind.
    }
  }
  return null;
}

/** The cover for the sample manhwa of the "Sound familiar?" cards. */
export async function readerCover() {
  const found = await searchMangaUpdates("Omniscient Reader");
  return (
    found.find((result) => result.type === "manhwa" && result.posterUrl)
      ?.posterUrl ?? null
  );
}
