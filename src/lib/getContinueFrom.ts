import type { Entry, MediaItem } from "@/types/media";

/**
 * The first unwatched entry after the last watched one. Falls back to the
 * earliest unwatched entry, so `null` only means everything is watched.
 * With nothing watched, that is the first entry.
 */
export function getContinueFrom({ entries }: MediaItem): Entry | null {
  const lastWatched = entries.findLastIndex((entry) => entry.watched);
  const unwatched = (entry: Entry) => !entry.watched;
  return (
    entries.slice(lastWatched + 1).find(unwatched) ??
    entries.find(unwatched) ??
    null
  );
}
