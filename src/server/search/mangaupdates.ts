// Manga, manhwa, manhua and Asian web and light novels. Their acceptable use
// policy asks for credit, caching and spaced requests.
import { defaultEntryTitle, MAX_ENTRIES } from "@/lib/customMedia";
import { facts, type TitleInfo } from "@/lib/titleInfo";
import type { MediaType, SearchResult } from "@/types/media";
import { cached } from "./cache";
import { clean, getJson, safeImage } from "./http";
import { plainText, rated, summary } from "./text";
import { createQueue } from "./queue";
import type { CatalogData } from "./types";

const API = "https://api.mangaupdates.com/v1";
const GAP_MS = 1000;
const MAX_RESULTS = 15;
const MAX_OVERVIEW = 2000;

// Anything else they list (fan-made, artbooks and the like) is left out.
const TYPES: Record<string, MediaType> = {
  Manga: "manga",
  Manhwa: "manhwa",
  Manhua: "manhua",
  Novel: "novel",
};
const HIDDEN_GENRES = new Set(["Adult", "Hentai", "Smut", "Doujinshi"]);

export interface Series {
  series_id: number;
  title?: string;
  type?: string;
  year?: string;
  image?: { url?: { original?: string | null } };
  genres?: { genre?: string }[];
  description?: string | null;
  status?: string | null;
  latest_chapter?: number | null;
  completed?: boolean;
  authors?: { name?: string }[];
  bayesian_rating?: number | null;
  rating_votes?: number | null;
}

// One request a second. A search gives up rather than wait long; adding or
// refreshing a title can afford to.
const turn = createQueue(GAP_MS);
const SEARCH_WAIT_MS = 2000;
const TITLE_WAIT_MS = 20_000;

const remembered = <T>(key: string, wait: number, ask: () => Promise<T>) =>
  cached(`mangaupdates:${key}`, async () => {
    await turn(wait);
    return ask();
  });

const yearFrom = (year?: string) => {
  const value = Number(/^\d{4}/.exec(year ?? "")?.[0]);
  return value >= 1880 && value <= 2100 ? value : undefined;
};

/** `undefined` for what isn't shown: adult titles and other kinds. */
export function toSeries(series: Series) {
  const type = TYPES[series.type ?? ""];
  const adult = series.genres?.some(({ genre }) =>
    HIDDEN_GENRES.has(genre ?? ""),
  );
  if (!type || adult) return undefined;
  return {
    type,
    // The type already says it's a novel.
    title: clean(
      plainText(series.title).replace(/\s*\(Novel\)$/i, ""),
      "Untitled",
      300,
    ),
    year: yearFrom(series.year),
    posterUrl: safeImage(series.image?.url?.original),
  };
}

/**
 * Their best guess at how many chapters there are; 0 if it can't be told. The
 * "latest chapter" counts translated releases, so for novels only the written
 * status is used.
 */
export function chapterTotal({ type, latest_chapter, status }: Series) {
  const written =
    /(\d{1,3}(?:,\d{3})+|\d{1,5})\s+(?:[A-Za-z]+\s+){0,3}Chapters?\b/i
      .exec(plainText(status))?.[1]
      .replaceAll(",", "");
  const latest = type === "Novel" ? 0 : Math.floor(latest_chapter ?? 0);
  return Math.min(MAX_ENTRIES, Math.max(Number(written ?? 0), latest, 0));
}

const genreNames = ({ genres }: Series) =>
  genres?.map(({ genre }) => clean(genre, "", 40)).filter(Boolean);

export async function searchMangaUpdates(
  query: string,
  year?: number,
): Promise<SearchResult[]> {
  const { results } = await remembered(
    `search:${year ?? ""}:${query.toLowerCase()}`,
    SEARCH_WAIT_MS,
    () =>
      getJson<{ results: { record: Series }[] }>(
        `${API}/series/search`,
        {},
        undefined,
        // More than are shown, as some are filtered out.
        { search: query, perpage: 40, ...(year && { year: String(year) }) },
      ),
  );
  return results
    .flatMap(({ record }) => {
      const found = toSeries(record);
      if (!found) return [];
      return [
        {
          id: `mangaupdates:series:${record.series_id}`,
          ...found,
          overview: summary(synopsis(record.description)),
          genres: genreNames(record),
          rating: rated(record.bayesian_rating, record.rating_votes ?? 0),
        },
      ];
    })
    .slice(0, MAX_RESULTS);
}

/** This week's most followed, of everything or of one type. */
export async function popularSeries(type?: "Novel"): Promise<Series[]> {
  const { results } = await remembered(
    `popular:${type ?? "all"}`,
    TITLE_WAIT_MS,
    () =>
      getJson<{ results: { record: Series }[] }>(
        `${API}/series/search`,
        {},
        undefined,
        { orderby: "week_pos", perpage: 100, ...(type && { type: [type] }) },
      ),
  );
  return results.map(({ record }) => record);
}

const series = (id: string) =>
  remembered(`series:${id}`, TITLE_WAIT_MS, () =>
    getJson<Series>(`${API}/series/${id}`),
  );

export async function mangaUpdatesDetails(id: string): Promise<CatalogData> {
  const data = await series(id);
  const found = toSeries(data);
  if (!found) throw new Error("not a title that is listed");
  return {
    source: "MANGAUPDATES",
    externalId: `series:${id}`,
    ...found,
    entries: Array.from({ length: chapterTotal(data) }, (_, i) => ({
      externalId: String(i + 1),
      title: defaultEntryTitle(found.type, i + 1),
      number: i + 1,
    })),
  };
}

/**
 * The story only. Descriptions often end with links to places to read it,
 * which Continuum doesn't pass on.
 */
export const synopsis = (description: unknown) =>
  typeof description === "string"
    ? plainText(
        description.split(
          /\n\s*(?:\*\*)?(?:Original|Official|Links?)\b[^\n]*:/i,
        )[0],
      )
    : "";

export function seriesInfo(data: Series): TitleInfo {
  const posterUrl = safeImage(data.image?.url?.original);
  const authors = [
    ...new Set(data.authors?.map((a) => clean(plainText(a.name), "", 60))),
  ];
  return {
    ...(posterUrl && { posterUrl }),
    overview: clean(synopsis(data.description), "", MAX_OVERVIEW) || undefined,
    facts: facts([
      ["Authors", authors.filter(Boolean).join(", ")],
      ["First published", yearFrom(data.year)],
      ["Genres", data.genres?.map(({ genre }) => genre).join(", ")],
      ["Status", data.completed ? "Completed" : "Ongoing"],
      // The first line says how much of it exists.
      ["Length", clean(plainText(data.status).split("\n")[0], "", 80)],
    ]),
  };
}

export const mangaUpdatesInfo = async (id: string) =>
  seriesInfo(await series(id));
