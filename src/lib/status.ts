import type { Entry, MediaItem } from "@/types/media";

/** How far along something is: finished, part-way, or not started. */
export type Status = "done" | "progress" | "new";

export const STATUS_LABEL: Record<Status, string> = {
  done: "Done",
  progress: "Ongoing",
  new: "Not started",
};

/** A single film or episode can also say it was passed over. */
export type EntryStatus = Status | "skipped";

export const ENTRY_STATUS_LABEL: Record<EntryStatus, string> = {
  ...STATUS_LABEL,
  skipped: "Skipped",
};

/** Nothing left to do with it: watched, or skipped on purpose. */
export const isFinished = (entry: Pick<Entry, "watched" | "skipped">) =>
  Boolean(entry.watched || entry.skipped);

export const finishedCount = (entries: Entry[]) =>
  entries.filter(isFinished).length;

export function statusOf(entries: Entry[]): Status {
  const finished = finishedCount(entries);
  if (!finished) return "new";
  return finished === entries.length ? "done" : "progress";
}

/** A single film or episode: done when watched, ongoing once a stop is saved. */
export function entryStatusOf(
  entry: Pick<Entry, "watched" | "skipped" | "position">,
): EntryStatus {
  if (entry.watched) return "done";
  if (entry.skipped) return "skipped";
  return entry.position ? "progress" : "new";
}

type Title = Pick<MediaItem, "entries" | "skipped">;

/**
 * Where a title stands. With nothing left to do it is "done" if you watched any
 * of it, and "skipped" if you passed on all of it.
 */
export function titleStatus({ entries, skipped }: Title): EntryStatus {
  const status = statusOf(entries);
  if (!skipped && status !== "done") return status;
  return entries.some((entry) => entry.watched) ? "done" : "skipped";
}

export const isTitleFinished = (item: Title) => {
  const status = titleStatus(item);
  return status === "done" || status === "skipped";
};

/** A group's titles together. */
export function groupStatus(items: Title[]): EntryStatus {
  if (items.length && items.every(isTitleFinished)) {
    const skipped = items.every((item) => titleStatus(item) === "skipped");
    return skipped ? "skipped" : "done";
  }
  return items.every((item) => titleStatus(item) === "new")
    ? "new"
    : "progress";
}

/** How many entries are finished, and how many of those were passed over. */
export function titleCounts({ entries, skipped }: Title) {
  const watched = entries.filter((entry) => entry.watched).length;
  // A skipped title passes over everything you hadn't watched.
  const passed = skipped
    ? entries.length - watched
    : finishedCount(entries) - watched;
  return { finished: watched + passed, skipped: passed };
}
