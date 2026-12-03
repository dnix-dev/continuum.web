import assert from "node:assert/strict";
import { test } from "node:test";
import { newlyAddedTitles, unfinishedTitles } from "@/lib/home";
import type { MediaItem } from "@/types/media";

const DAY = 86_400_000;
const NOW = 100 * DAY;

const item = (
  id: string,
  marks: boolean[],
  extra: Partial<MediaItem> = {},
): MediaItem => ({
  id,
  type: "series",
  title: id,
  entries: marks.map((watched, i) => ({
    id: `${id}${i}`,
    title: "e",
    watched,
  })),
  ...extra,
});

test("pick up: only titles you started, the latest marked first", () => {
  const library = [
    item("just-added", [false, false], { addedAt: NOW, updatedAt: NOW }),
    item("old-mark", [true, false], { progressAt: NOW - 5 * DAY }),
    item("new-mark", [true, false], { progressAt: NOW - DAY }),
    item("finished", [true], { progressAt: NOW }),
  ];
  assert.deepEqual(
    unfinishedTitles(library).map((i) => i.id),
    ["new-mark", "old-mark"],
  );
});

test("a title with entries marked but no date still counts as started", () => {
  const library = [item("legacy", [true, false], { updatedAt: 5 })];
  assert.deepEqual(
    unfinishedTitles(library).map((i) => i.id),
    ["legacy"],
  );
});

test("newly added: unstarted, within 30 days, newest first", () => {
  const library = [
    item("fresh", [false], { addedAt: NOW - DAY }),
    item("fresher", [false], { addedAt: NOW - 1000 }),
    item("old-unstarted", [false], { addedAt: NOW - 40 * DAY }),
    item("started", [true, false], { addedAt: NOW - DAY, progressAt: NOW }),
  ];
  assert.deepEqual(
    newlyAddedTitles(library, NOW).map((i) => i.id),
    ["fresher", "fresh"],
  );
});

test("a group is one card, and not under newly added if it is already started", () => {
  const library = [
    item("a", [false], { groupId: "g", addedAt: NOW - DAY }),
    item("b", [false], { groupId: "g", addedAt: NOW - 2 * DAY }),
    item("c", [true, false], { groupId: "h", progressAt: NOW }),
    item("d", [false], { groupId: "h", addedAt: NOW - DAY }),
  ];
  assert.deepEqual(
    newlyAddedTitles(library, NOW).map((i) => i.id),
    ["a"],
  );
});
