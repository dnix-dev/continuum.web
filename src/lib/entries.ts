import { typeInfo } from "@/lib/mediaTypes";
import { isFinished } from "@/lib/status";
import { duration } from "@/lib/titleInfo";
import type { Entry, MediaItem, MediaType } from "@/types/media";
import { LOCALE } from "@/lib/locale";

/** The latest watched entry in release order. */
export function getLastWatched({ entries }: MediaItem): Entry | null {
  return entries.findLast((entry) => entry.watched) ?? null;
}

/** Read by chapter, as comics and novels are. */
export const isReadType = (type: MediaType) => typeInfo(type).action === "read";
/** Movies and franchises list releases, not numbered episodes. */
export const isMovieType = (type: MediaType) =>
  type === "movie" || type === "collection";

/** Anything watched can be left partway through. */
export const canStop = (type: MediaType) => typeInfo(type).action === "watch";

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

/**
 * An entry in two parts: its code ("S1 · E8", "Chapter 100", a film's title)
 * and, when it has one, its own name ("Khun's Strategy").
 */
export function entryParts(type: MediaType, entry: Entry) {
  const unit = unitLabel(type);
  if (!unit) return { code: entry.title, name: undefined };
  const code = entry.season
    ? `S${entry.season} · E${entry.number}`
    : `${unit} ${entry.number}`;
  return { code, name: ownTitle(type, entry) || undefined };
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
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/** A moment in the reader's own time zone. */
export const formatWhen = (time: number | string) =>
  new Intl.DateTimeFormat(LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(time));

/** When a finished entry was finished, or nothing if it wasn't saved. */
export const watchedWhen = (entry: Entry) =>
  entry.watchedAt ? formatWhen(entry.watchedAt) : undefined;

/** The same, shorter: no year while it is this one ("Dec 3, 8:21 PM"). */
const formatWhenShort = (time: number) => {
  const date = new Date(time);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat(LOCALE, {
    month: "short",
    day: "numeric",
    ...(thisYear ? {} : { year: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const timeOf = (iso?: string) => (iso ? Date.parse(iso) : 0);

/** The latest time given among these, or 0. Of entries tied on it, the lines
 * below name the furthest along. */
const newest = (times: number[]) => Math.max(0, ...times);

/** The unwatched entry whose stopping time was set last, if any has one. */
const lastStopped = ({ entries }: MediaItem) =>
  entries
    .filter((entry) => !isFinished(entry) && entry.position)
    .sort((a, b) => timeOf(b.positionAt) - timeOf(a.positionAt))[0];

/** In a list the entry is named; a single one is already named above. */
const named = (item: MediaItem, entry: Entry | undefined, words: string) =>
  entry && item.entries.length > 1
    ? `${entryLabel(item.type, entry)}: ${words.charAt(0).toLowerCase()}${words.slice(1)}`
    : words;

/** When the last mark was made, a bulk one included. */
function markedInfo(item: MediaItem) {
  const watched = item.entries.filter((entry) => entry.watched);
  if (!watched.length) return null;
  const { done, Done } = progressWords(item.type);
  if (!item.progressAt) {
    return watched.length === item.entries.length
      ? `${Done}, date not recorded`
      : null;
  }
  // Bulk marking dates no entry, so then none is named.
  const latest = newest(watched.map((entry) => timeOf(entry.watchedAt)));
  const entry =
    latest >= item.progressAt
      ? watched.findLast((one) => timeOf(one.watchedAt) === latest)
      : undefined;
  return named(
    item,
    entry,
    `Last changed to ${done} on ${formatWhen(item.progressAt)}`,
  );
}

/**
 * The entry the last mark was made on, as its label ("S1 · E2 Title"), for
 * lists of more than one; `undefined` otherwise.
 */
export function lastChangedLabel(item: MediaItem) {
  const watched = item.entries.filter((entry) => entry.watched);
  if (!watched.length || !item.progressAt || item.entries.length < 2) {
    return undefined;
  }
  const latest = newest(watched.map((entry) => timeOf(entry.watchedAt)));
  if (latest < item.progressAt) return undefined;
  const entry = watched.findLast((one) => timeOf(one.watchedAt) === latest);
  return entry && entryLabel(item.type, entry);
}

/**
 * The line under a title's name: the last mark with the entry it was made on
 * ("Last changed to watched S1 · E8 on Dec 3, 2026, 8:13 PM"), or where you
 * stopped, whichever was later; `null` when there is neither.
 */
export function lastChangedInfo(
  item: MediaItem,
  /** "Changed to watched S1 · E8 Dec 3, 8:21 PM", for a tight line. */
  short = false,
) {
  const stopped = stoppedInfo(item);
  const watched = item.entries.filter((entry) => entry.watched);
  const { done, Done } = progressWords(item.type);
  let marked: string | null = null;
  if (watched.length && !item.progressAt) {
    marked =
      watched.length === item.entries.length
        ? `${Done}, date not recorded`
        : null;
  } else if (watched.length && item.progressAt) {
    // Bulk marking dates no entry, so then none is named.
    const latest = newest(watched.map((entry) => timeOf(entry.watchedAt)));
    const entry =
      latest >= item.progressAt
        ? watched.findLast((one) => timeOf(one.watchedAt) === latest)
        : undefined;
    const which =
      entry && item.entries.length > 1 ? entryLabel(item.type, entry) : "";
    marked = short
      ? // The short line has an icon for the word, so it is left out here.
        [which, formatWhenShort(item.progressAt)].filter(Boolean).join(" ")
      : `Last changed to ${done}${which && ` ${which}`} on <i>${formatWhen(item.progressAt)}</i>`;
  }
  if (!marked || !stopped) return stopped ?? marked;
  const stoppedLater =
    timeOf(lastStopped(item).positionAt) > (item.progressAt ?? 0);
  return stoppedLater ? stopped : marked;
}

/** Where you stopped, in the entry you did that for last. */
function stoppedInfo(item: MediaItem) {
  const entry = lastStopped(item);
  if (!entry?.position) return null;
  const time = [duration(entry.position), duration(entry.runtime)]
    .filter(Boolean)
    .join(" of ");
  const words = named(item, entry, `Stopped at ${time}`);
  return entry.positionAt
    ? `${words} · ${formatWhen(entry.positionAt)}`
    : words;
}

/** When anything was last marked or given a stopping time. */
export const lastProgress = (item: MediaItem) =>
  newest([
    item.progressAt ?? 0,
    ...item.entries.map((entry) => timeOf(entry.positionAt)),
  ]);

/**
 * What you did last in a title, a mark or a stopping time, or `null` when there
 * is neither.
 */
export function titleLastInfo(item: MediaItem) {
  const marked = markedInfo(item);
  const stopped = stoppedInfo(item);
  if (!marked || !stopped) return stopped ?? marked;
  const stoppedLater =
    timeOf(lastStopped(item).positionAt) > (item.progressAt ?? 0);
  return stoppedLater ? stopped : marked;
}

/** When an entry was finished, in the reader's own time zone. */
export function finishedInfo(type: MediaType, entry: Entry) {
  const { done, Done } = progressWords(type);
  if (entry.skipped) return "Skipped";
  if (!entry.watched) {
    if (!entry.position) return `Not ${done} yet`;
    // Times saved before this was kept have no date.
    return entry.positionAt
      ? `Stopped ${formatWhen(entry.positionAt)}`
      : "Stopped, date not recorded";
  }
  // Bulk marking saves no date.
  if (!entry.watchedAt) return `${Done}, date not recorded`;
  return `${Done} ${formatWhen(entry.watchedAt)}`;
}

export function groupBySeason(entries: Entry[]) {
  const seasons = new Map<number, Entry[]>();
  for (const entry of entries) {
    const season = entry.season ?? 1;
    seasons.set(season, [...(seasons.get(season) ?? []), entry]);
  }
  return [...seasons];
}
