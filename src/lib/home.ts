import { getContinueFrom } from "@/lib/getContinueFrom";
import { NEWLY_ADDED_DAYS } from "@/lib/group";
import { titleStatus } from "@/lib/status";
import type { MediaItem } from "@/types/media";

const lastTouched = (item: MediaItem) =>
  Math.max(item.updatedAt ?? 0, item.progressAt ?? 0);

const newestFirst = (a: MediaItem, b: MediaItem) =>
  lastTouched(b) - lastTouched(a);

/** Whether anything has been marked watched or read in the title. */
export const isStarted = (item: MediaItem) =>
  item.progressAt !== undefined || item.entries.some((entry) => entry.watched);

/** A group is shown once, as its first title in the order given. */
function oneCardPerGroup(titles: MediaItem[]) {
  const seenGroups = new Set<string>();
  return titles.filter(({ groupId }) => {
    if (!groupId) return true;
    if (seenGroups.has(groupId)) return false;
    seenGroups.add(groupId);
    return true;
  });
}

/** The titles you pinned, the latest pin first. */
export const pinnedTitles = (library: MediaItem[]) =>
  library
    .filter((item) => item.pinnedAt)
    .sort((a, b) => b.pinnedAt! - a.pinnedAt!);

/**
 * Titles you have started and not finished, the one you marked something in
 * most recently first. Only adding a title never puts it here. A group gets one
 * card, for its latest unfinished title.
 */
export function unfinishedTitles(library: MediaItem[]) {
  const progress = (item: MediaItem) => item.progressAt ?? lastTouched(item);
  return oneCardPerGroup(
    library
      .filter((item) => isStarted(item) && getContinueFrom(item))
      .sort((a, b) => progress(b) - progress(a)),
  );
}

/**
 * Titles added in the last 30 days that nothing has been marked in yet, newest
 * first, with a group (that isn't already under "pick up") shown once. Marking
 * the first thing moves a title to `unfinishedTitles`.
 */
export function newlyAddedTitles(library: MediaItem[], now: number) {
  const since = now - NEWLY_ADDED_DAYS * 24 * 60 * 60 * 1000;
  const started = new Set(
    library.filter(isStarted).flatMap((item) => item.groupId ?? []),
  );
  return oneCardPerGroup(
    library
      .filter(
        (item) =>
          // Nothing marked yet, or a film was added to the collection after.
          (!isStarted(item) ||
            (item.newEntriesAt ?? 0) > (item.progressAt ?? 0)) &&
          getContinueFrom(item) &&
          Math.max(item.addedAt ?? 0, item.newEntriesAt ?? 0) > since &&
          (!(item.groupId && started.has(item.groupId)) ||
            (item.newEntriesAt ?? 0) > (item.progressAt ?? 0)),
      )
      .sort(
        (a, b) =>
          Math.max(b.addedAt ?? 0, b.newEntriesAt ?? 0) -
          Math.max(a.addedAt ?? 0, a.newEntriesAt ?? 0),
      ),
  );
}

/** Titles with everything marked: finished, or caught up on what's out. */
export const finishedTitles = (library: MediaItem[]) =>
  library
    .filter(
      (item) =>
        item.entries.length > 0 &&
        !getContinueFrom(item) &&
        titleStatus(item) !== "skipped",
    )
    .sort(newestFirst);
