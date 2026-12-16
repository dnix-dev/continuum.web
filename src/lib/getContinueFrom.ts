import { isFinished } from "@/lib/status";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A partly watched film comes first. Otherwise the first unwatched entry after
 * the last watched one, falling back to the earliest unwatched, so `null` only
 * means
 * everything is watched or skipped. With nothing watched, that is the first entry.
 */
export function getContinueFrom({ entries, skipped }: MediaItem): Entry | null {
  if (skipped) return null;
  const lastWatched = entries.findLastIndex((entry) => entry.watched);
  const unwatched = (entry: Entry) => !isFinished(entry);
  return (
    entries.find((entry) => unwatched(entry) && entry.position) ??
    entries.slice(lastWatched + 1).find(unwatched) ??
    entries.find(unwatched) ??
    null
  );
}
