import type { MediaType } from "@/types/media";

type Held = {
  sourceId?: string;
  type: MediaType;
  title: string;
  year?: number;
};
type Found = { id: string; type: MediaType; title: string; year?: number };

/** `tmdb:movie` from `tmdb:movie:1496696`: which source's kind of page it is. */
const pageKind = (id: string) => id.split(":").slice(0, 2).join(":");

/**
 * Whether a search result is a title already in the library. The same source
 * page is one title. Two pages of one source are two titles, even when their
 * names and years match (two TMDB films both called "Breeders", 2026). Only
 * across sources, or against a title typed in by hand, does the name and year
 * stand in for the page.
 */
export function isInLibrary(item: Held, result: Found) {
  if (item.sourceId === result.id) return true;
  if (item.sourceId && pageKind(item.sourceId) === pageKind(result.id)) {
    return false;
  }
  return (
    (item.type === result.type ||
      (result.type === "movie" && item.type === "collection")) &&
    item.title === result.title &&
    item.year === result.year
  );
}
