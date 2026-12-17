import { rowTitle } from "@/lib/entries";
import { finishedCount, isFinished, statusOf, type Status } from "@/lib/status";
import type { Entry } from "@/types/media";

/** One stop on the jump rail: a season, a range of chapters, or a film. */
export interface JumpItem {
  /** The id of the group, or of the entry when `entry` is set. */
  id: string;
  entry?: boolean;
  label: string;
  done: number;
  total: number;
  status: Status;
  /** The one you are up to. */
  next: boolean;
}

/** More films than this share a dot, by tag or by tens. */
export const FILM_DOTS = 12;
const CHUNK = 10;

const stopOf = (
  entries: Entry[],
  label: string,
  nextId?: string,
): JumpItem => ({
  id: entries[0].id,
  entry: true,
  label,
  done: finishedCount(entries),
  total: entries.length,
  status:
    entries.length === 1 && entries[0].position && !isFinished(entries[0])
      ? "progress"
      : statusOf(entries),
  next: entries.some((entry) => entry.id === nextId),
});

/**
 * The stops for a collection's films, in the order they are shown: one for
 * each film, or, with many films, one for each tag, or for each ten.
 */
export function filmStops(entries: Entry[], nextId?: string): JumpItem[] {
  if (entries.length < 3) return [];
  if (entries.length <= FILM_DOTS) {
    return entries.map((entry) =>
      stopOf([entry], rowTitle("collection", entry), nextId),
    );
  }
  // Tags, in the order they first show, when there are a few of them.
  const tags = new Map<string, Entry[]>();
  for (const entry of entries) {
    const tag = entry.tag?.trim() || "Other";
    tags.set(tag, [...(tags.get(tag) ?? []), entry]);
  }
  if (tags.size >= 2 && tags.size <= FILM_DOTS) {
    return [...tags].map(([tag, films]) => stopOf(films, tag, nextId));
  }
  return Array.from({ length: Math.ceil(entries.length / CHUNK) }, (_, i) => {
    const films = entries.slice(i * CHUNK, (i + 1) * CHUNK);
    const first = i * CHUNK + 1;
    return stopOf(films, `Films ${first}–${first + films.length - 1}`, nextId);
  });
}
