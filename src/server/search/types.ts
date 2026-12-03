import type { MediaType } from "@/types/media";

export type SourceName = "TMDB" | "TVMAZE" | "MANGAUPDATES";

export interface CatalogEntryData {
  externalId: string;
  title: string;
  season?: number;
  number?: number;
  releaseDate?: string;
  /** Films only. Left out when the running time isn't known. */
  isShort?: boolean;
  /** Films and episodes, in minutes. */
  runtime?: number;
}

/** A title as a source describes it, ready to store. */
export interface CatalogData {
  source: SourceName;
  externalId: string;
  type: MediaType;
  title: string;
  year?: number;
  posterUrl?: string;
  entries: CatalogEntryData[];
}

/** Keeps what is already out; a title not out yet keeps everything listed. */
export function released<T extends { releaseDate?: string }>(entries: T[]): T[] {
  const today = new Date().toISOString().slice(0, 10);
  const out = entries.filter(
    (entry) => entry.releaseDate && entry.releaseDate <= today,
  );
  return out.length ? out : entries;
}
