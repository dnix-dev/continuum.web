import assert from "node:assert/strict";
import { test } from "node:test";
import { filmStops } from "../src/lib/jumpStops";
import type { Entry } from "../src/types/media";

const film = (n: number, extra: Partial<Entry> = {}): Entry => ({
  id: `f${n}`,
  title: `Film ${n}`,
  watched: false,
  ...extra,
});
const films = (
  count: number,
  extra: (n: number) => Partial<Entry> = () => ({}),
) => Array.from({ length: count }, (_, i) => film(i + 1, extra(i + 1)));

test("two films need no rail", () => {
  assert.deepEqual(filmStops(films(2)), []);
});

test("a few films get a dot each, with their progress", () => {
  const stops = filmStops(
    films(3, (n) => ({ watched: n === 1 })),
    "f2",
  );
  assert.deepEqual(
    stops.map((stop) => [stop.id, stop.entry, stop.status, stop.next]),
    [
      ["f1", true, "done", false],
      ["f2", true, "new", true],
      ["f3", true, "new", false],
    ],
  );
});

test("a film you stopped partway is in progress", () => {
  const stops = filmStops(films(3, (n) => (n === 2 ? { position: 40 } : {})));
  assert.equal(stops[1].status, "progress");
});

test("many films share a dot by tag, in the order the tags first show", () => {
  const stops = filmStops(
    films(14, (n) => ({ tag: n % 2 ? "Original" : "OVA" })),
  );
  assert.deepEqual(
    stops.map((stop) => [stop.label, stop.total, stop.id]),
    [
      ["Original", 7, "f1"],
      ["OVA", 7, "f2"],
    ],
  );
});

test("many untagged films share a dot by ten", () => {
  const stops = filmStops(films(23));
  assert.deepEqual(
    stops.map((stop) => [stop.label, stop.total]),
    [
      ["Films 1–10", 10],
      ["Films 11–20", 10],
      ["Films 21–23", 3],
    ],
  );
});

test("a group is done when all its films are, and up next when it holds that one", () => {
  const stops = filmStops(
    films(23, (n) => ({ watched: n <= 10 })),
    "f15",
  );
  assert.equal(stops[0].status, "done");
  assert.equal(stops[1].next, true);
  assert.equal(stops[1].status, "new");
});
