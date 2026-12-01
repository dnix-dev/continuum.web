import type { Entry, MediaItem } from "@/types/media";

/**
 * A partly watched film comes first. Otherwise the first unwatched entry after
 * the last watched one, falling back to the earliest unwatched, so `null` only
 * means everything is watched. With nothing watched, that is the first entry.
 */
export function getContinueFrom({ entries }: MediaItem): Entry | null {
  const lastWatched = entries.findLastIndex((entry) => entry.watched);
  const unwatched = (entry: Entry) => !entry.watched;
  return (
    entries.find((entry) => unwatched(entry) && entry.position) ??
    entries.slice(lastWatched + 1).find(unwatched) ??
    entries.find(unwatched) ??
    null
  );
}
