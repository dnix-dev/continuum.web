import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allTicked,
  EVERYTHING,
  isTicked,
  toggleAll,
  toggleType,
} from "@/lib/typeFilter";
import type { MediaType } from "@/types/media";

const found: MediaType[] = ["movie", "manga", "manhwa"];
const ticked = (filter: typeof EVERYTHING) =>
  found.filter((type) => isTicked(filter, type));

test("everything starts ticked, and unticking one unticks All", () => {
  assert.deepEqual(ticked(EVERYTHING), found);
  assert.ok(allTicked(EVERYTHING, found));
  const without = toggleType(EVERYTHING, "movie", found);
  assert.deepEqual(ticked(without), ["manga", "manhwa"]);
  assert.ok(!allTicked(without, found));
  // A kind that turns up later is ticked.
  assert.ok(isTicked(without, "novel"));
  assert.deepEqual(toggleType(without, "movie", found), EVERYTHING);
});

test("unticking All clears every box, ready to pick one", () => {
  const none = toggleAll(EVERYTHING, found);
  assert.deepEqual(ticked(none), []);
  const one = toggleType(none, "manhwa", found);
  assert.deepEqual(ticked(one), ["manhwa"]);
  assert.ok(!isTicked(one, "novel"));
  assert.deepEqual(toggleAll(one, found), EVERYTHING);
  const all = toggleType(toggleType(one, "movie", found), "manga", found);
  assert.deepEqual(all, EVERYTHING);
});
