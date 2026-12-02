import assert from "node:assert/strict";
import { test } from "node:test";
import { monthlyActivity, nextMonth } from "@/lib/monthly";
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
