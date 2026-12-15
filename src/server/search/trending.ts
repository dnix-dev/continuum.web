// What's ranked highest on TMDB this week, for the public landing page.
import { languagesOf } from "@/lib/countryLanguages";
import { entryLabel } from "@/lib/entries";
import type {
  SampleCollection,
  SampleFilm,
  SampleSeries,
  TrendingTitle,
} from "@/lib/landingData";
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

/**
 * This week's list. For a country, the titles in its own language come first,
 * each group in the world's order. (TMDB's trending has no country version.)
 */
const list = async (kind: "tv" | "movie", page = 1, country?: string) => {
  const found = (
    await tmdbGet<{ results: Found[] }>(`/trending/${kind}/week?page=${page}`)
  ).results
    // A poster is required, and adult titles never appear.
    .filter((item) => item.poster_path && !item.adult);
  const own = country ? languagesOf(country) : [];
  if (!own.length) return found;
  const local = (item: Found) => own.includes(item.original_language ?? "");
  return [...found.filter(local), ...found.filter((item) => !local(item))];
};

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

/**
 * A mix for the slider: movie, TV series, anime, and round again. For a
 * country, what is popular there; the world's list if that gives too few.
 */
export async function trendingTitles(country?: string) {
  if (country) {
    const own = await mixFor(country).catch(() => []);
    if (own.length >= 4) return own;
  }
  return mixFor();
}

async function mixFor(country?: string): Promise<TrendingTitle[]> {
  // Anime is a small share of TV, so a few pages are needed to find some.
  const [movies, ...pages] = await Promise.all([
    list("movie", 1, country),
    list("tv", 1, country),
    list("tv", 2, country),
    list("tv", 3, country),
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

/**
 * A series from this week's list for the "What episode was I on?" card: its
 * latest season with at least four episodes out, continuing from the third.
 * Anime and other animation are left out; the card is about a TV series.
 */
export async function sampleSeries(
  country?: string,
  { exclude, min = 4 }: { exclude?: string; min?: number } = {},
): Promise<SampleSeries | null> {
  if (country) {
    const own = await sampleFrom(country, exclude, min).catch(() => null);
    if (own) return own;
  }
  return sampleFrom(undefined, exclude, min);
}

/**
 * A second series, for the "Removed from your streaming service?" card: not
 * the one on the first card, and with a season long enough to be near its end.
 */
export async function removedSeries(country?: string) {
  const first = await sampleSeries(country).catch(() => null);
  return sampleSeries(country, { exclude: first?.title, min: 5 });
}

async function sampleFrom(
  country: string | undefined,
  exclude: string | undefined,
  min: number,
): Promise<SampleSeries | null> {
  const found = (await list("tv", 1, country)).filter(
    (show) => !show.genre_ids?.includes(ANIMATION_GENRE),
  );
  const today = new Date().toISOString().slice(0, 10);
  // Episodes with real names are better for the card; one with only
  // "Episode 3" is kept as a second choice.
  let plain: SampleSeries | null = null;
  for (const show of ranked(found, "tv").slice(0, 14)) {
    if (!show.released || show.title === exclude) continue;
    try {
      const { entries } = await tmdbDetails("tv", show.id.split(":")[2]);
      const seasons = [...new Set(entries.map((entry) => entry.season ?? 1))];
      for (const season of seasons.sort((a, b) => b - a)) {
        const episodes = entries
          .filter((entry) => (entry.season ?? 1) === season)
          .filter((entry) => !entry.releaseDate || entry.releaseDate <= today)
          .sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
        if (episodes.length < min) continue;
        const next = 3;
        const named = !/^episode \d+$/i.test(episodes[next - 1].title.trim());
        const card: SampleSeries = {
          title: show.title,
          poster: show.posterUrl,
          season,
          total: episodes.length,
          next,
          nextName: named ? episodes[next - 1].title : undefined,
          rows: episodes.slice(0, next).map((episode, index) => ({
            label: `${episode.number ?? index + 1}. ${episode.title}`,
            done: index < next - 1,
          })),
        };
        if (named) return card;
        plain ??= card;
        break;
      }
    } catch {
      // Try the next one.
    }
  }
  return plain;
}

/**
 * Three films from this week's list (a country's own first), already out. The
 * card says "you finished it long ago", so films from earlier years come
 * first; this year's fill in if there are fewer than three.
 */
export async function sampleFilms(country?: string): Promise<SampleFilm[]> {
  const pages = await Promise.all([
    list("movie", 1, country),
    list("movie", 2, country),
  ]);
  const out = ranked(pages.flat(), "movie").filter((film) => film.released);
  const thisYear = new Date().getFullYear();
  const older = out.filter((film) => film.year && film.year < thisYear);
  const films = [...older, ...out.filter((film) => !older.includes(film))]
    .slice(0, 3)
    .map((film) => ({
      title: film.title,
      year: film.year,
      poster: film.posterUrl,
    }));
  return films.length === 3 ? films : [];
}

/**
 * A film series for the "Organise and share" section: the first of this week's
 * films (a country's own first) that belongs to one with at least three films
 * already out, in release order.
 */
export async function sampleCollection(
  country?: string,
): Promise<SampleCollection | null> {
  const today = new Date().toISOString().slice(0, 10);
  const pages = await Promise.all([
    list("movie", 1, country),
    list("movie", 2, country),
  ]);
  for (const film of pages.flat().slice(0, 14)) {
    try {
      const detail = await tmdbGet<{
        belongs_to_collection?: { id: number } | null;
      }>(`/movie/${film.id}`);
      const id = detail.belongs_to_collection?.id;
      if (!id) continue;
      const set = await tmdbGet<{
        name?: string;
        parts?: (Found & { release_date?: string })[];
      }>(`/collection/${id}`);
      const parts = (set.parts ?? [])
        .filter(
          (part) =>
            part.poster_path &&
            !part.adult &&
            part.release_date &&
            part.release_date <= today,
        )
        .sort((a, b) => (a.release_date! < b.release_date! ? -1 : 1))
        .flatMap((part) => {
          const result = toResult(part, "movie");
          return result.posterUrl
            ? [
                {
                  title: result.title,
                  year: result.year,
                  poster: result.posterUrl,
                },
              ]
            : [];
        });
      if (parts.length >= 3 && set.name) {
        return { name: set.name, parts: parts.slice(0, 4) };
      }
    } catch {
      // Try the next film.
    }
  }
  return null;
}
