// Search order and fallback (see the brief): TMDB, then TVmaze for TV.
import { MAX_ENTRIES } from "@/lib/customMedia";
import type { SearchResult } from "@/types/media";
import { SourceError } from "./http";
import { searchTmdb, tmdbConfigured, tmdbDetails } from "./tmdb";
import { searchTvmaze, tvmazeDetails } from "./tvmaze";
import type { CatalogData, SourceName } from "./types";

export async function searchSources(query: string): Promise<SearchResult[]> {
  let results: SearchResult[] = [];
  let failed = !tmdbConfigured();
  if (!failed) {
    try {
      results = await searchTmdb(query);
    } catch (error) {
      console.error("TMDB search failed:", (error as Error).message);
      failed = true;
    }
  }
  // Fall back when TMDB is unavailable or knows no show by that name.
  if (!results.some((r) => r.type === "series" || r.type === "anime")) {
    try {
      results = [...results, ...(await searchTvmaze(query))];
    } catch (error) {
      console.error("TVmaze search failed:", (error as Error).message);
      if (failed) throw new SourceError("no source answered");
    }
  }
  return results;
}

const RESULT_ID = /^(?:tmdb:(tv|movie|collection)|tvmaze:(tv)):(\d{1,10})$/;

/** Which stored catalog title a result id means. */
export function parseResultId(resultId: string) {
  const match = RESULT_ID.exec(resultId);
  if (!match) throw new SourceError("unknown result");
  const [, tmdbKind, , number] = match;
  const source = tmdbKind ? ("TMDB" as const) : ("TVMAZE" as const);
  return { source, externalId: `${tmdbKind ?? "tv"}:${number}` };
}

/** The title and its full entry list, straight from the source. */
export async function fetchCatalog(
  source: SourceName,
  externalId: string,
): Promise<CatalogData> {
  const [kind, id] = externalId.split(":");
  const data =
    source === "TMDB" ? await tmdbDetails(kind, id) : await tvmazeDetails(id);
  if (!data.entries.length) throw new SourceError("nothing listed yet");
  return { ...data, entries: data.entries.slice(0, MAX_ENTRIES) };
}
