import assert from "node:assert/strict";
import { test } from "node:test";
import { newlyAddedRows, recentRows } from "@/lib/group";
import type { MediaItem } from "@/types/media";

const item = (
  id: string,
  progressAt: number | undefined,
  updatedAt: number,
  groupId?: string,
): MediaItem => ({
  id,
  type: "series",
  title: id,
  progressAt,
  updatedAt,
  groupId,
  entries: [],
});

const ids = (rows: ReturnType<typeof recentRows>) =>
  rows.map((row) => (row.kind === "item" ? row.item.id : row.id));

test("a title only added is not recent; marking one is", () => {
  const library = [
    item("added-just-now", undefined, 900),
    item("marked-earlier", 100, 100),
    item("marked-latest", 500, 500),
  ];
  assert.deepEqual(ids(recentRows(library, {})), [
    "marked-latest",
    "marked-earlier",
  ]);
});

test("a group counts by its most recently marked title", () => {
  const library = [
    item("a", 200, 200, "g"),
    item("b", 800, 800, "g"),
    item("solo", 500, 500),
  ];
  assert.deepEqual(ids(recentRows(library, { g: "Group" })), ["g", "solo"]);
});

test("with nothing marked yet, nothing is recent", () => {
  const library = [item("older", undefined, 1), item("newer", undefined, 2)];
  assert.deepEqual(ids(recentRows(library, {})), []);
});

test("newly added: unmarked titles, newest added first", () => {
  const added = (id: string, addedAt: number, progressAt?: number) => ({
    ...item(id, progressAt, 0),
    addedAt,
  });
  const library = [
    added("old", 100),
    added("marked", 300, 50),
    added("fresh", 200),
  ];
  assert.deepEqual(ids(newlyAddedRows(library, {}, 1000)), ["fresh", "old"]);
  assert.deepEqual(ids(recentRows(library, {})), ["marked"]);
});

test("newly added drops out after 30 days", () => {
  const day = 24 * 60 * 60 * 1000;
  const now = 100 * day;
  const added = (id: string, addedAt: number) => ({
    ...item(id, undefined, 0),
    addedAt,
  });
  const library = [
    added("yesterday", now - day),
    added("29-days", now - 29 * day),
    added("31-days", now - 31 * day),
  ];
  assert.deepEqual(ids(newlyAddedRows(library, {}, now)), [
    "yesterday",
    "29-days",
  ]);
});

test("a collection given a new film shows under newly added, in the sidebar too", () => {
  const DAY = 86_400_000;
  const now = 100 * DAY;
  const library: MediaItem[] = [
    {
      ...item("collection", undefined, 0),
      addedAt: now - 90 * DAY,
      newEntriesAt: now - DAY,
    },
    {
      ...item("caught-up", now - DAY, 0),
      addedAt: now - 90 * DAY,
      newEntriesAt: now - 2 * DAY,
    },
    { ...item("old", undefined, 0), addedAt: now - 90 * DAY },
  ];
  assert.deepEqual(ids(newlyAddedRows(library, {}, now)), ["collection"]);
});
