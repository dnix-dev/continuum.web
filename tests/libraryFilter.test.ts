import assert from "node:assert/strict";
import { test } from "node:test";
import {
  categoriesIn,
  filterLibrary,
  groupedSummary,
  groupsIn,
  NO_FILTER,
  typesIn,
  yearsIn,
} from "@/lib/libraryFilter";
import type { MediaItem } from "@/types/media";

const entry = (watched: boolean) => ({
  id: Math.random().toString(),
  title: "e",
  watched,
});
const item = (
  id: string,
  type: MediaItem["type"],
  year: number | undefined,
  marks: boolean[],
  updatedAt: number,
): MediaItem => ({
  id,
  type,
  title: id,
  year,
  updatedAt,
  progressAt: updatedAt,
  entries: marks.map(entry),
});

const library = [
  item("a", "series", 2020, [true, false], 3),
  item("b", "movie", 2020, [true], 2),
  item("c", "manga", 2018, [false], 1),
  item("d", "series", undefined, [false, false], 4),
];

test("filters by status", () => {
  assert.deepEqual(
    filterLibrary(library, { ...NO_FILTER, status: "ongoing" }).map(
      (i) => i.id,
    ),
    ["a"],
  );
  assert.deepEqual(
    filterLibrary(library, { ...NO_FILTER, status: "done" }).map((i) => i.id),
    ["b"],
  );
  assert.deepEqual(
    filterLibrary(library, { ...NO_FILTER, status: "new" }).map((i) => i.id),
    ["d", "c"],
  );
});

test("filters by type and year together, newest update first", () => {
  assert.deepEqual(
    filterLibrary(library, { ...NO_FILTER, type: "series" }).map((i) => i.id),
    ["d", "a"],
  );
  assert.deepEqual(
    filterLibrary(library, {
      status: "all",
      type: "series",
      year: "2020",
      group: "all",
      sort: "updated",
    }).map((i) => i.id),
    ["a"],
  );
  assert.equal(filterLibrary(library, NO_FILTER).length, 4);
});

test("lists the types and years that exist", () => {
  assert.deepEqual(
    typesIn(library).map((t) => t.value),
    ["series", "movie", "manga"],
  );
  assert.deepEqual(yearsIn(library), ["2020", "2018"]);
});

test("sorts by title and by year, years missing last", () => {
  const ids = (sort: "az" | "za" | "year-new" | "year-old") =>
    filterLibrary(library, { ...NO_FILTER, sort }).map((i) => i.id);
  assert.deepEqual(ids("az"), ["a", "b", "c", "d"]);
  assert.deepEqual(ids("za"), ["d", "c", "b", "a"]);
  assert.deepEqual(ids("year-new"), ["a", "b", "c", "d"]);
  assert.deepEqual(ids("year-old"), ["c", "a", "b", "d"]);
});

test("counts each type by how far along its titles are", () => {
  const found = categoriesIn(library);
  assert.deepEqual(
    found.map((c) => [c.type, c.total, c.done, c.ongoing, c.notStarted]),
    [
      ["series", 2, 0, 1, 1],
      ["movie", 1, 1, 0, 0],
      ["manga", 1, 0, 0, 1],
    ],
  );
});

test("recently updated puts marked titles first; adding alone is no update", () => {
  const added = (
    id: string,
    addedAt: number,
    progressAt?: number,
  ): MediaItem => ({
    id,
    type: "series",
    title: id,
    addedAt,
    progressAt,
    // Adding stamps an edit time too, which must not count.
    updatedAt: addedAt,
    entries: [],
  });
  const lib = [
    added("just-added", 900),
    added("marked-long-ago", 100, 150),
    added("marked-lately", 200, 500),
    added("added-earlier", 300),
  ];
  const ids = (sort: "updated" | "added") =>
    filterLibrary(lib, { ...NO_FILTER, sort }).map((i) => i.id);
  assert.deepEqual(ids("updated"), [
    "marked-lately",
    "marked-long-ago",
    "just-added",
    "added-earlier",
  ]);
  assert.deepEqual(ids("added"), [
    "just-added",
    "added-earlier",
    "marked-lately",
    "marked-long-ago",
  ]);
});

test("filters by group: one, any, or all", () => {
  const withGroup = (id: string, groupId?: string): MediaItem => ({
    ...item(id, "series", 2020, [false], 1),
    groupId,
  });
  const lib = [withGroup("a", "g1"), withGroup("b", "g2"), withGroup("c")];
  const ids = (group: string) =>
    filterLibrary(lib, { ...NO_FILTER, group })
      .map((i) => i.id)
      .sort();
  assert.deepEqual(ids("all"), ["a", "b", "c"]);
  assert.deepEqual(ids("any"), ["a", "b"]);
  assert.deepEqual(ids("g2"), ["b"]);
  assert.deepEqual(
    groupsIn(lib, { g1: "Star Wars", g2: "Alien" }).map((g) => [
      g.name,
      g.count,
    ]),
    [
      ["Alien", 1],
      ["Star Wars", 1],
    ],
  );
  assert.deepEqual(groupedSummary(lib), {
    total: 2,
    done: 0,
    ongoing: 0,
    notStarted: 2,
  });
});
