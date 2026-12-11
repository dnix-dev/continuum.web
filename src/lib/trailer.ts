/** One entry of TMDB's list of videos for a title. */
export interface TmdbVideo {
  key?: string;
  site?: string;
  type?: string;
  official?: boolean;
  iso_639_1?: string;
  published_at?: string;
}

/** A YouTube video's id: 11 letters, digits, "-" and "_". Nothing else is linked. */
const YOUTUBE_ID = /^[\w-]{11}$/;

/**
 * The link to the best trailer in TMDB's list: a YouTube trailer first, then a
 * teaser; official before unofficial, English before other languages, and the
 * newest of those. `undefined` when there is none.
 */
export function pickTrailer(videos: TmdbVideo[]): string | undefined {
  const usable = videos.filter(
    (video) =>
      video.site === "YouTube" &&
      typeof video.key === "string" &&
      YOUTUBE_ID.test(video.key) &&
      (video.type === "Trailer" || video.type === "Teaser"),
  );
  const score = (video: TmdbVideo) =>
    (video.type === "Trailer" ? 4 : 0) +
    (video.official ? 2 : 0) +
    (video.iso_639_1 === "en" ? 1 : 0);
  const best = [...usable].sort(
    (a, b) =>
      score(b) - score(a) ||
      (b.published_at ?? "").localeCompare(a.published_at ?? ""),
  )[0];
  return best ? `https://www.youtube.com/watch?v=${best.key}` : undefined;
}

/** One anime of Jikan's search, as far as a trailer is concerned. */
export interface JikanAnime {
  title?: string;
  title_english?: string | null;
  title_japanese?: string | null;
  titles?: { title?: string }[];
  year?: number | null;
  aired?: { prop?: { from?: { year?: number | null } } };
  trailer?: { youtube_id?: string | null };
}

const plain = (text: string | null | undefined) =>
  (text ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/**
 * The trailer of the anime in a search that is the one asked for: its name
 * matches exactly (in any language Jikan lists) and, when both years are known,
 * the years are within one. A near match is no match, so a wrong trailer is
 * never shown; `undefined` when none fits.
 */
export function pickJikanTrailer(
  results: JikanAnime[],
  title: string,
  year?: number | null,
): string | undefined {
  const wanted = plain(title);
  if (!wanted) return undefined;
  for (const anime of results) {
    const id = anime.trailer?.youtube_id;
    if (typeof id !== "string" || !YOUTUBE_ID.test(id)) continue;
    const names = [
      anime.title,
      anime.title_english,
      anime.title_japanese,
      ...(anime.titles ?? []).map((entry) => entry.title),
    ];
    if (!names.some((name) => plain(name) === wanted)) continue;
    const when = anime.year ?? anime.aired?.prop?.from?.year;
    if (year && when && Math.abs(year - when) > 1) continue;
    return `https://www.youtube.com/watch?v=${id}`;
  }
  return undefined;
}
