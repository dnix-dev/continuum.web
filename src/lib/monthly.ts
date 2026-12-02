import { typeInfo } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";

export interface MonthTitle {
  item: MediaItem;
  /** Entries marked watched or read in the month. */
  count: number;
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
      if (title) title.count += 1;
      else month.titles.push({ item, count: 1 });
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
