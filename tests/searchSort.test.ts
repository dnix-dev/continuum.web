import assert from "node:assert/strict";
import { test } from "node:test";
import { sortResults } from "@/lib/searchSort";
import type { SearchResult } from "@/types/media";

const r = (id: string, year?: number, rating?: number): SearchResult => ({
  id,
  type: "movie",
  title: id,
  year,
  rating,
});
const list = [
  r("b", 2015, 7.5),
  r("a", undefined, 9),
  r("c", 2020),
  r("d", 2010, 8),
];
const ids = (sort: Parameters<typeof sortResults>[1]) =>
  sortResults(list, sort).map((x) => x.id);

test("best keeps the search's own order; the list is never changed", () => {
  assert.deepEqual(ids("best"), ["b", "a", "c", "d"]);
  ids("az");
  assert.deepEqual(
    list.map((x) => x.id),
    ["b", "a", "c", "d"],
  );
});

test("sorts by name, year and rating, with the unknown ones last", () => {
  assert.deepEqual(ids("az"), ["a", "b", "c", "d"]);
  assert.deepEqual(ids("za"), ["d", "c", "b", "a"]);
  assert.deepEqual(ids("year-new"), ["c", "b", "d", "a"]);
  assert.deepEqual(ids("year-old"), ["d", "b", "c", "a"]);
  assert.deepEqual(ids("rating"), ["a", "d", "b", "c"]);
});
