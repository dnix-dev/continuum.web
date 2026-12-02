import { typeInfo } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";

export interface MonthTitle {
  item: MediaItem;
  /** Entries marked watched or read in the month. */
  count: number;
  /** When the last of them was marked, in ms. */
  lastAt: number;
}

export interface Month {
  /** "2026-03": the year and month, as the reader's own clock has them. */
  key: string;
  watched: number;
  read: number;
  /** Listened to, or completed. */
  other: number;
  titles: MonthTitle[];
}

export const monthKeyOf = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

/** "March 2026". */
export function monthLabel(key: string) {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

/** The month before or after `key`. */
export function nextMonth(key: string, step: 1 | -1) {
  const [year, month] = key.split("-").map(Number);
  return monthKeyOf(new Date(year, month - 1 + step, 1));
}

/**
 * What was watched or read, month by month, newest first. Only entries with a
 * date count; ones ticked in bulk have none, and are reported as `undated`.
 */
export function monthlyActivity(library: MediaItem[]) {
  const months = new Map<string, Month>();
  let undated = 0;

  for (const item of library) {
    const action = typeInfo(item.type).action;
    for (const entry of item.entries) {
      if (!entry.watched) continue;
      const when = entry.watchedAt ? new Date(entry.watchedAt) : null;
      if (!when || Number.isNaN(when.getTime())) {
        undated += 1;
        continue;
      }
      const key = monthKeyOf(when);
      const month = months.get(key) ?? {
        key,
        watched: 0,
        read: 0,
        other: 0,
        titles: [],
      };
      if (action === "watch") month.watched += 1;
      else if (action === "read") month.read += 1;
      else month.other += 1;
      const title = month.titles.find((t) => t.item.id === item.id);
      if (title) {
        title.count += 1;
        title.lastAt = Math.max(title.lastAt, when.getTime());
      } else month.titles.push({ item, count: 1, lastAt: when.getTime() });
      months.set(key, month);
    }
  }

  for (const month of months.values())
    month.titles.sort(
      (a, b) => b.count - a.count || a.item.title.localeCompare(b.item.title),
    );
  return {
    months: [...months.values()].sort((a, b) => b.key.localeCompare(a.key)),
    undated,
  };
}

export type MonthSort =
  "most" | "latest" | "az" | "za" | "year-new" | "year-old";

const byName = (a: MonthTitle, b: MonthTitle) =>
  a.item.title.localeCompare(b.item.title, undefined, {
    sensitivity: "base",
    numeric: true,
  });

/** Titles without a year go last, whichever way the years run. */
const byYear = (direction: 1 | -1) => (a: MonthTitle, b: MonthTitle) => {
  if (!a.item.year || !b.item.year)
    return Number(!a.item.year) - Number(!b.item.year);
  return (a.item.year - b.item.year) * direction || byName(a, b);
};

const SORTS: Record<MonthSort, (a: MonthTitle, b: MonthTitle) => number> = {
  most: (a, b) => b.count - a.count || byName(a, b),
  latest: (a, b) => b.lastAt - a.lastAt || byName(a, b),
  az: byName,
  za: (a, b) => byName(b, a),
  "year-new": byYear(-1),
  "year-old": byYear(1),
};

/** A month's titles in the chosen order, leaving the original as it was. */
export const sortMonthTitles = (titles: MonthTitle[], sort: MonthSort) =>
  titles.toSorted(SORTS[sort]);
