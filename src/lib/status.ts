import type { Entry } from "@/types/media";

/** How far along something is: finished, part-way, or not started. */
export type Status = "done" | "progress" | "new";

export const STATUS_LABEL: Record<Status, string> = {
  done: "Done",
  progress: "Ongoing",
  new: "Not started",
};

export function statusOf(entries: Entry[]): Status {
  const watched = entries.filter((entry) => entry.watched).length;
  if (!watched) return "new";
  return watched === entries.length ? "done" : "progress";
}

/** A single film or episode: done when watched, ongoing once a stop is saved. */
export function entryStatusOf(
  entry: Pick<Entry, "watched" | "position">,
): Status {
  if (entry.watched) return "done";
  return entry.position ? "progress" : "new";
}
