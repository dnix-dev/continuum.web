import assert from "node:assert/strict";
import { test } from "node:test";
import { exampleLibrary } from "@/lib/exampleLibrary";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { getLastWatched } from "@/lib/entries";
import type { TrendingTitle } from "@/lib/landingData";

const entry = (number: number, watched = false) => ({
  id: String(number),
  title: `Episode ${number}`,
  season: 1,
  number,
  watched,
});
const title = (id: string, place?: TrendingTitle["place"]) =>
  ({ id, title: id, type: "series", released: true, place }) as TrendingTitle;

test("a title with a place continues from the release it points at", () => {
  const [item] = exampleLibrary([
    title("a", {
      next: "S1 · E4",
      unwatched: 5,
      lastEntry: entry(3),
      nextEntry: entry(4),
    }),
  ]);
  assert.equal(getLastWatched(item)?.number, 3);
  assert.equal(getContinueFrom(item)?.number, 4);
});

test("titles without a place are left out", () => {
  assert.equal(exampleLibrary([title("a")]).length, 0);
});

test("earlier titles come out as more recently used", () => {
  const place = { next: "x", unwatched: 1, nextEntry: entry(2) };
  const items = exampleLibrary([title("a", place), title("b", place)]);
  assert.ok((items[0].updatedAt ?? 0) > (items[1].updatedAt ?? 0));
});
