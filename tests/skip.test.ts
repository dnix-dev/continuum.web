import assert from "node:assert/strict";
import { test } from "node:test";
import { copyChange } from "@/lib/collectionCheck";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { filterLibrary, NO_FILTER } from "@/lib/libraryFilter";
import {
  entryStatusOf,
  groupStatus,
  statusOf,
  titleCounts,
  titleStatus,
} from "@/lib/status";
import type { Entry, MediaItem } from "@/types/media";

const film = (id: string, more: Partial<Entry> = {}): Entry => ({
  id,
  title: id,
  watched: false,
  ...more,
});

test("a skipped film counts as finished, not as watched", () => {
  const entries = [film("a", { watched: true }), film("b", { skipped: true })];
  assert.equal(statusOf(entries), "done");
  assert.equal(entryStatusOf(entries[1]), "skipped");
});

test("continuing passes over a skipped film", () => {
  const item = {
    entries: [film("a", { skipped: true, position: 10 }), film("b")],
  } as MediaItem;
  assert.equal(getContinueFrom(item)?.id, "b");
});

test("skipping reaches unwatched copies only", () => {
  const was = film("a");
  const state = film("a", { skipped: true });
  assert.equal(copyChange(was, state, film("b"))?.skipped, true);
  assert.equal(copyChange(was, state, film("b", { watched: true })), undefined);
});

test("unmarking leaves a skipped copy, unskipping leaves a watched one", () => {
  const skippedCopy = film("b", { skipped: true });
  const watchedCopy = film("b", { watched: true });
  const unmarked = film("a");
  assert.equal(
    copyChange(film("a", { watched: true }), unmarked, skippedCopy),
    undefined,
  );
  const skipped = film("a", { skipped: true });
  assert.equal(copyChange(skipped, unmarked, watchedCopy), undefined);
  assert.equal(copyChange(skipped, unmarked, skippedCopy)?.skipped, undefined);
});

test("a title skipped part-way reads done, and keeps its progress", () => {
  const item = {
    title: "a",
    skipped: true,
    entries: [film("1", { watched: true }), film("2")],
  } as MediaItem;
  assert.equal(titleStatus(item), "done");
  assert.equal(getContinueFrom(item), null);
  assert.equal(groupStatus([item]), "done");
  assert.equal(
    filterLibrary([item], { ...NO_FILTER, status: "done" }).length,
    1,
  );
});

test("a title skipped without watching any of it reads skipped", () => {
  const entries = [film("1"), film("2")];
  assert.equal(titleStatus({ entries, skipped: true }), "skipped");
});

test("a skipped title counts every film, watched or not", () => {
  const entries = [
    film("1", { watched: true }),
    film("2", { skipped: true }),
    film("3"),
  ];
  assert.deepEqual(titleCounts({ entries, skipped: true }), {
    finished: 3,
    skipped: 2,
  });
});
