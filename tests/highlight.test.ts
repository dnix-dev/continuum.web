import assert from "node:assert/strict";
import { test } from "node:test";
import { splitMatch } from "@/lib/highlight";

test("sets the match apart, in any case", () => {
  assert.deepEqual(splitMatch("Solo Leveling", "solo"), [
    { text: "Solo", match: true },
    { text: " Leveling", match: false },
  ]);
  assert.deepEqual(splitMatch("Solo Camping for Two", " camping "), [
    { text: "Solo ", match: false },
    { text: "Camping", match: true },
    { text: " for Two", match: false },
  ]);
});

test("no match, or no words, is one plain piece", () => {
  assert.deepEqual(splitMatch("Frieren", "zzz"), [
    { text: "Frieren", match: false },
  ]);
  assert.deepEqual(splitMatch("Frieren", " "), [
    { text: "Frieren", match: false },
  ]);
});
