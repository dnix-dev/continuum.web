import { typeInfo } from "@/lib/mediaTypes";
import type { Entry, MediaItem, MediaType } from "@/types/media";

/** The latest watched entry in release order. */
export function getLastWatched({ entries }: MediaItem): Entry | null {
  return entries.findLast((entry) => entry.watched) ?? null;
}

/** Read by chapter, as comics and novels are. */
export const isReadType = (type: MediaType) => typeInfo(type).action === "read";
/** Movies and franchises list releases, not numbered episodes. */
export const isMovieType = (type: MediaType) =>
  type === "movie" || type === "collection";

const WORDS = {
  watch: {
    done: "watched",
    Done: "Watched",
    last: "Last watched",
    resume: "Continue watching from",
  },
  read: {
    done: "read",
    Done: "Read",
    last: "Last read",
    resume: "Continue reading from",
  },
  listen: {
    done: "listened",
    Done: "Listened",
    last: "Last listened",
    resume: "Continue listening from",
  },
  // "Continue completing" would read oddly.
  complete: {
    done: "completed",
    Done: "Completed",
    last: "Last completed",
    resume: "Continue from",
  },
};

export const progressWords = (type: MediaType) => WORDS[typeInfo(type).action];

const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

/** "Episode", "Chapter" or the user's own word; none for movies. */
function unitLabel(type: MediaType) {
  const { unit } = typeInfo(type);
  return unit ? capitalize(unit) : undefined;
}

/** "episode", "chapters" and so on, for counts. */
export function unitName(type: MediaType, count: number) {
  const unit = typeInfo(type).unit ?? "release";
  if (count === 1) return unit;
  return /(s|x|z|ch|sh)$/.test(unit) ? `${unit}es` : `${unit}s`;
}

/** The heading of a list: "Episodes", "Chapters", "Releases"… */
export const listHeading = (type: MediaType) => capitalize(unitName(type, 2));

/** The title, unless it only repeats the number ("Chapter 5"). */
function ownTitle(type: MediaType, entry: Entry) {
  return entry.title === `${unitLabel(type)} ${entry.number}`
    ? ""
    : entry.title;
}

/** One line for summaries, such as "S2 · E3 Title" or "Chapter 5". */
export function entryLabel(type: MediaType, entry: Entry) {
  const unit = unitLabel(type);
  if (!unit) return entry.title;
  const prefix = entry.season
    ? `S${entry.season} · E${entry.number}`
    : `${unit} ${entry.number}`;
  return `${prefix} ${ownTitle(type, entry)}`.trim();
}

/** The name of a row inside its own list. */
export function rowTitle(type: MediaType, entry: Entry) {
  const unit = unitLabel(type);
  if (!unit) return entry.title;
  const title = ownTitle(type, entry);
  return title ? `${entry.number}. ${title}` : `${unit} ${entry.number}`;
}

export function formatDate(iso: string) {
  // A year on its own is shown as it is.
  if (iso.length === 4) return iso;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/** When an entry was finished, in the reader's own time zone. */
export function finishedInfo(type: MediaType, entry: Entry) {
  const { done, Done } = progressWords(type);
  if (!entry.watched) return `Not ${done} yet`;
  // Bulk marking saves no date.
  if (!entry.watchedAt) return `${Done}, date not recorded`;
  const when = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(entry.watchedAt));
  return `${Done} ${when}`;
}

export function groupBySeason(entries: Entry[]) {
  const seasons = new Map<number, Entry[]>();
  for (const entry of entries) {
    const season = entry.season ?? 1;
    seasons.set(season, [...(seasons.get(season) ?? []), entry]);
  }
  return [...seasons];
}
