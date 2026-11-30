import { getContinueFrom } from "@/lib/getContinueFrom";
import type { MediaItem } from "@/types/media";

const lastTouched = (item: MediaItem) =>
  Math.max(item.updatedAt ?? 0, item.progressAt ?? 0);

const newestFirst = (a: MediaItem, b: MediaItem) =>
  lastTouched(b) - lastTouched(a);

/**
 * Every title with something left, most recently used first. A group gets one
 * card, for its latest unfinished title.
 */
export function unfinishedTitles(library: MediaItem[]) {
  const seenGroups = new Set<string>();
  return library
    .filter((item) => getContinueFrom(item))
    .sort(newestFirst)
    .filter(({ groupId }) => {
      if (!groupId) return true;
      if (seenGroups.has(groupId)) return false;
      seenGroups.add(groupId);
      return true;
    });
}

/** Titles with everything marked: finished, or caught up on what's out. */
export const finishedTitles = (library: MediaItem[]) =>
  library
    .filter((item) => item.entries.length > 0 && !getContinueFrom(item))
    .sort(newestFirst);
