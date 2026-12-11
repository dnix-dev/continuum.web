import {
  pickJikanTrailer,
  pickTrailer,
  type JikanAnime,
  type TmdbVideo,
} from "@/lib/trailer";
import { cached } from "./cache";
import { getJson } from "./http";
import { tmdbGet } from "./tmdb";

/**
 * The link to a movie's or show's trailer on YouTube, from TMDB; `undefined`
 * when it has none. `kind` and `id` are checked by the caller.
 */
export function tmdbTrailer(kind: "movie" | "tv", id: string) {
  return cached(`tmdb:trailer:${kind}:${id}`, async () => {
    // English first, then whatever the title has, so a film with only another
    // language's trailer still gets one.
    const all = await tmdbGet<{ results?: TmdbVideo[] }>(
      `/${kind}/${id}/videos?language=en-US&include_video_language=en,null`,
    ).catch(() => undefined);
    const found = pickTrailer(all?.results ?? []);
    if (found) return found;
    const any = await tmdbGet<{ results?: TmdbVideo[] }>(
      `/${kind}/${id}/videos`,
    );
    return pickTrailer(any.results ?? []);
  });
}

/**
 * The link to an anime's trailer on YouTube, from Jikan (MyAnimeList), found by
 * its name and year since the title may come from another source; `undefined`
 * when none matches.
 */
export function jikanTrailer(title: string, year?: number | null) {
  const name = title.slice(0, 200);
  return cached(
    `jikan:trailer:${name.toLowerCase()}:${year ?? ""}`,
    async () => {
      const found = await getJson<{ data?: JikanAnime[] }>(
        `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(name)}&limit=8&sfw=false`,
      );
      return pickJikanTrailer(found.data ?? [], name, year);
    },
  );
}
