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
