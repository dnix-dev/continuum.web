import { groupsOf, inGroup } from "@/lib/membership";
import { BUILT_IN, typeLabel } from "@/lib/mediaTypes";
import {
  groupStatus,
  titleStatus,
  type EntryStatus,
} from "@/lib/status";
import type { MediaItem, MediaType } from "@/types/media";

/** "ongoing" is a title with some, but not all, of its entries done. */
export type StatusFilter = "all" | "ongoing" | "done" | "new" | "skipped";

export type SortOrder =
  "updated" | "added" | "az" | "za" | "year-new" | "year-old";

export interface LibraryFilter {
  status: StatusFilter;
  /** "all", or one type. */
  type: "all" | MediaType;
  /** "all", or a release year as text. */
  year: string;
  /** "all"; "any" for titles that are in some group; or one group's id. */
  group: string;
  /** "all", or a tag a title's films carry. */
  tag?: string;
  sort: SortOrder;
}

export const NO_FILTER: LibraryFilter = {
  status: "all",
  type: "all",
  year: "all",
  group: "all",
  tag: "all",
  sort: "updated",
};

/** For the summaries, which have no place for skipped: it counts as done. */
const countedAs = (item: MediaItem) => {
  const status = titleStatus(item);
  return status === "skipped" ? "done" : status;
};

const STATUS_OF: Record<Exclude<StatusFilter, "all">, EntryStatus> = {
  ongoing: "progress",
  done: "done",
  new: "new",
  skipped: "skipped",
};

/** Whether a title is at the chosen stage; "all" lets everything through. */
export const matchesStatus = (item: MediaItem, status: StatusFilter) =>
  status === "all" || titleStatus(item) === STATUS_OF[status];

/** The same for a group, going by its titles together. */
export const groupMatchesStatus = (items: MediaItem[], status: StatusFilter) =>
  status === "all" || groupStatus(items) === STATUS_OF[status];

const byTitle = (a: MediaItem, b: MediaItem) =>
  a.title.localeCompare(b.title, undefined, {
    sensitivity: "base",
    numeric: true,
  });

/** Titles without a year go last, whichever way the years run. */
const byYear = (direction: 1 | -1) => (a: MediaItem, b: MediaItem) => {
  if (!a.year || !b.year) return Number(!a.year) - Number(!b.year);
  return (a.year - b.year) * direction || byTitle(a, b);
};

const SORTS: Record<SortOrder, (a: MediaItem, b: MediaItem) => number> = {
  // Marked titles first, by when you last marked something. Ones only added
  // follow, newest first: adding a title isn't an update.
  updated: (a, b) =>
    (b.progressAt ?? 0) - (a.progressAt ?? 0) ||
    (b.addedAt ?? 0) - (a.addedAt ?? 0),
  // A collection given a new film counts as added again, as in the sidebar.
  added: (a, b) =>
    Math.max(b.addedAt ?? 0, b.newEntriesAt ?? 0) -
    Math.max(a.addedAt ?? 0, a.newEntriesAt ?? 0),
  az: byTitle,
  za: (a, b) => byTitle(b, a),
  "year-new": byYear(-1),
  "year-old": byYear(1),
};

/** Puts titles in a chosen order (a copy; the list given is left as it is). */
export const sortTitles = (items: MediaItem[], sort: SortOrder) =>
  [...items].sort(SORTS[sort]);

/** Every title that passes all three filters, in the chosen order. */
export function filterLibrary(library: MediaItem[], filter: LibraryFilter) {
  return library
    .filter(
      (item) =>
        matchesStatus(item, filter.status) &&
        (filter.type === "all" || item.type === filter.type) &&
        (filter.year === "all" || String(item.year ?? "") === filter.year) &&
        (filter.group === "all" ||
          (filter.group === "any"
            ? Boolean(item.groupId)
            : inGroup(item, filter.group))) &&
        (!filter.tag ||
          filter.tag === "all" ||
          item.entries.some((entry) => entry.tag === filter.tag)),
    )
    .sort(SORTS[filter.sort]);
}

/**
 * The titles a dropdown counts: those passing every other filter, so its
 * numbers say how many you would see by choosing each option.
 */
export const withoutFilter = (
  library: MediaItem[],
  filter: LibraryFilter,
  omit: "type" | "year" | "group" | "tag",
) =>
  filterLibrary(library, {
    ...filter,
    [omit]: omit === "tag" ? undefined : "all",
  });

/** Whether a title has a film with this tag. */
export const hasTag = (item: MediaItem, tag: string) =>
  item.entries.some((entry) => entry.tag === tag);

/** The types in the library, in the order first met, with their names. */
export function typesIn(library: MediaItem[]) {
  const seen = new Map<MediaType, string>();
  for (const item of library)
    if (!seen.has(item.type)) seen.set(item.type, typeLabel(item.type));
  return [...seen].map(([value, label]) => ({ value, label }));
}

/** The tags on the films in the library, in name order, with how many titles have each. */
export function tagsIn(library: MediaItem[]) {
  const counts = new Map<string, number>();
  for (const item of library) {
    const tags = new Set(
      item.entries.flatMap((entry) => (entry.tag ? [entry.tag] : [])),
    );
    for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ value: tag, label: tag, count }))
    .sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { numeric: true }),
    );
}

/** The release years in the library, newest first. */
export function yearsIn(library: MediaItem[]) {
  const years = new Set<number>();
  for (const item of library) if (item.year) years.add(item.year);
  return [...years].sort((a, b) => b - a).map(String);
}

export interface Category {
  type: MediaType;
  label: string;
  total: number;
  done: number;
  ongoing: number;
  notStarted: number;
}

const BUILT_IN_ORDER = Object.keys(BUILT_IN);

/** One entry per type in the library: built-in types in their usual order, then your own. */
export function categoriesIn(library: MediaItem[]): Category[] {
  const found = new Map<MediaType, Category>();
  for (const item of library) {
    const category = found.get(item.type) ?? {
      type: item.type,
      label: typeLabel(item.type),
      total: 0,
      done: 0,
      ongoing: 0,
      notStarted: 0,
    };
    const status = countedAs(item);
    category.total += 1;
    if (status === "done") category.done += 1;
    else if (status === "progress") category.ongoing += 1;
    else category.notStarted += 1;
    found.set(item.type, category);
  }
  const rank = (type: MediaType) => {
    const at = BUILT_IN_ORDER.indexOf(type);
    return at === -1 ? BUILT_IN_ORDER.length : at;
  };
  return [...found.values()].sort(
    (a, b) => rank(a.type) - rank(b.type) || a.label.localeCompare(b.label),
  );
}

/** The groups that have titles in them, with how many, in name order. */
export function groupsIn(library: MediaItem[], groups: Record<string, string>) {
  const counts = new Map<string, number>();
  for (const item of library)
    for (const id of groupsOf(item))
      if (groups[id]) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts]
    .map(([id, count]) => ({ id, name: groups[id], count }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

/** How the titles that are in a group stand overall, for the Categories card. */
export function groupedSummary(library: MediaItem[]) {
  const grouped = library.filter((item) => item.groupId);
  if (!grouped.length) return undefined;
  const summary = { total: grouped.length, done: 0, ongoing: 0, notStarted: 0 };
  for (const item of grouped) {
    const status = countedAs(item);
    if (status === "done") summary.done += 1;
    else if (status === "progress") summary.ongoing += 1;
    else summary.notStarted += 1;
  }
  return summary;
}
