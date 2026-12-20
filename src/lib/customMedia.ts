import { progressWords, unitName } from "@/lib/entries";
import type { Entry, MediaItem, MediaType } from "@/types/media";

export const MAX_ENTRIES = 2000;

export interface CustomMediaInput {
  title: string;
  type: MediaType;
  year?: number;
  /** Episodes, chapters or parts: the last number. A movie always has one. */
  count: number;
  /** Adds a number 0 before number 1. */
  fromZero?: boolean;
  /** How many of them, from the start, are already done. */
  done: number;
  notes?: string;
  tag?: string;
}

export function countNoun(type: MediaType) {
  if (type === "collection") return "parts";
  return unitName(type, 2);
}

/** "episode", "chapter" or "part". */
export const entryNoun = (type: MediaType) =>
  type === "collection" ? "part" : unitName(type, 1);

export function defaultEntryTitle(type: MediaType, number: number) {
  const noun = entryNoun(type);
  return `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${number}`;
}

export function buildCustomItem(
  { title, type, year, count, fromZero, done, notes, tag }: CustomMediaInput,
  id: string,
): MediaItem {
  const first = fromZero ? 0 : 1;
  const entries =
    type === "movie"
      ? [{ id: `${id}-1`, title, watched: done > 0 }]
      : Array.from({ length: count - first + 1 }, (_, i) => ({
          id: `${id}-${i + 1}`,
          title: defaultEntryTitle(type, first + i),
          number: first + i,
          watched: i < done,
        }));
  return {
    id,
    type,
    title,
    year,
    notes,
    tag,
    entries,
    custom: true,
    addedAt: Date.now(),
  };
}

/** Places a release before the first later one, or at the end. */
export function insertByYear(entries: Entry[], entry: Entry) {
  const year = entry.releaseDate;
  const index = year
    ? entries.findIndex((other) => (other.releaseDate ?? "").slice(0, 4) > year)
    : -1;
  return entries.toSpliced(index === -1 ? entries.length : index, 0, entry);
}

/** Puts an entry in number order within its season. */
export function insertByNumber(entries: Entry[], entry: Entry) {
  const sameSeason = (other: Entry) => other.season === entry.season;
  let index = entries.findIndex(
    (other) => sameSeason(other) && (other.number ?? 0) > (entry.number ?? 0),
  );
  if (index === -1) {
    const last = entries.findLastIndex(sameSeason);
    index = last === -1 ? entries.length : last + 1;
  }
  return entries.toSpliced(index, 0, entry);
}

/** The label over the total: reading is "published", watching "so far". */
export const totalLabel = (type: MediaType) =>
  `Number of ${countNoun(type)} ${progressWords(type).done === "read" ? "published" : "so far"}`;
