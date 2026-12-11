import assert from "node:assert/strict";
import { test } from "node:test";
import { compareWithCreator } from "@/lib/creatorRemoved";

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
