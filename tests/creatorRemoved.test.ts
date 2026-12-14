import assert from "node:assert/strict";
import { test } from "node:test";
import { compareWithCreator, isNewFromCreator } from "@/lib/creatorRemoved";

test("what the creator took out, not what the follower added", () => {
  const { removed } = compareWithCreator(["a", "b", "own"], ["a"], ["a", "b"]);
  assert.deepEqual(removed, ["b"]);
});

test("titles seen in both are remembered from then on", () => {
  const first = compareWithCreator(["a", "b"], ["a", "b"], []);
  assert.deepEqual(first, { known: ["a", "b"], removed: [] });
  assert.deepEqual(compareWithCreator(["a", "b"], ["a"], first.known).removed, [
    "b",
  ]);
});

test("a title the follower no longer has is forgotten", () => {
  assert.deepEqual(compareWithCreator(["a"], ["a"], ["a", "gone"]).known, [
    "a",
  ]);
});

test("a title the follower took out is not offered back as new", () => {
  const mine = new Set<string | null>(["a"]);
  const known = new Set(["a", "b"]);
  // b came from the creator and was removed here; c is new from the creator.
  assert.equal(isNewFromCreator("b", mine, known), false);
  assert.equal(isNewFromCreator("c", mine, known), true);
  // One they still have is not new either.
  assert.equal(isNewFromCreator("a", mine, known), false);
});
