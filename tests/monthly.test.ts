import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dayHeading,
  monthlyActivity,
  nextMonth,
  sortMonthTitles,
} from "@/lib/monthly";
import type { Entry, MediaItem } from "@/types/media";

let n = 0;
const entry = (watchedAt?: string, watched = true): Entry => ({
  id: String(n++),
  title: "e",
  watched,
  watchedAt,
});
const item = (
  id: string,
  type: MediaItem["type"],
  entries: Entry[],
): MediaItem => ({
  id,
  type,
  title: id,
  entries,
});

// Midday, so the local date is the same in any time zone.
const library = [
  item("show", "series", [
    entry("2026-03-10T12:00:00"),
    entry("2026-03-11T12:00:00"),
    entry("2026-02-20T12:00:00"),
    entry(undefined),
    entry("2026-03-12T12:00:00", false),
  ]),
  item("book", "manga", [entry("2026-03-05T12:00:00")]),
  item("film", "movie", [entry("2026-02-02T12:00:00")]),
];

test("counts watched and read per month, newest month first", () => {
  const { months } = monthlyActivity(library);
  assert.deepEqual(
    months.map((m) => [m.key, m.watched, m.read]),
    [
      ["2026-03", 2, 1],
      ["2026-02", 2, 0],
    ],
  );
  assert.deepEqual(
    months[0].titles.map((t) => [t.item.id, t.count]),
    [
      ["show", 2],
      ["book", 1],
    ],
  );
});

test("reports entries marked without a date, and skips unwatched ones", () => {
  assert.equal(monthlyActivity(library).undated, 1);
});

test("steps to the month before or after", () => {
  assert.equal(nextMonth("2026-01", -1), "2025-12");
  assert.equal(nextMonth("2026-12", 1), "2027-01");
});

test("sorts a month's titles by marks, last mark, name or year", () => {
  const title = (id: string, count: number, lastAt: number, year?: number) => ({
    item: { ...item(id, "series", []), year },
    count,
    lastAt,
  });
  const titles = [
    title("b", 2, 10, 2020),
    title("a", 5, 5, undefined),
    title("c", 2, 20, 2018),
  ];
  const ids = (sort: Parameters<typeof sortMonthTitles>[1]) =>
    sortMonthTitles(titles, sort).map((t) => t.item.id);
  assert.deepEqual(ids("most"), ["a", "b", "c"]);
  assert.deepEqual(ids("latest"), ["c", "b", "a"]);
  assert.deepEqual(ids("az"), ["a", "b", "c"]);
  assert.deepEqual(ids("za"), ["c", "b", "a"]);
  assert.deepEqual(ids("year-new"), ["b", "c", "a"]);
  assert.deepEqual(ids("year-old"), ["c", "b", "a"]);
  // The list handed in is left as it was.
  assert.deepEqual(
    titles.map((t) => t.item.id),
    ["b", "a", "c"],
  );
});

test("a month's marks are also grouped by day, newest day first", () => {
  const { months } = monthlyActivity(library);
  const march = months[0];
  assert.deepEqual(
    march.days.map((d) => [d.key, d.titles.map((t) => [t.item.id, t.count])]),
    [
      ["2026-03-11", [["show", 1]]],
      ["2026-03-10", [["show", 1]]],
      ["2026-03-05", [["book", 1]]],
    ],
  );
});

test("a day is named Today, Yesterday or by its weekday", () => {
  const now = new Date(2026, 11, 2, 15, 0);
  assert.equal(dayHeading("2026-12-02", now).name, "Today");
  assert.equal(dayHeading("2026-12-01", now).name, "Yesterday");
  assert.equal(dayHeading("2026-11-27", now).name, "Friday");
  assert.equal(
    dayHeading("2026-12-02", now).detail.startsWith("Wednesday"),
    true,
  );
});
