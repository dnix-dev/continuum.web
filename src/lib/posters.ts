import { typeInfo } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

export const POSTER_WIDTH = 342;
export const POSTER_HEIGHT = 513;
/** Uploads are shrunk in the browser first (typically 30 to 70 kB), so this is generous. */
export const MAX_POSTER_BYTES = 150_000;

export type PosterSource = "TMDB" | "Open Library" | "Open Library and TMDB";

export interface PosterOption {
  url: string;
  label: string;
}

/**
 * Where pictures for this type can be found online, if anywhere. Comics get
 * volume covers from Open Library and any screen artwork from TMDB.
 */
export function posterSource(type: MediaType): PosterSource | null {
  if (type === "manga" || type === "manhwa" || type === "manhua") {
    return "Open Library and TMDB";
  }
  const { action } = typeInfo(type);
  if (action === "watch") return "TMDB";
  return action === "read" ? "Open Library" : null;
}
