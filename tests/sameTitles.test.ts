import assert from "node:assert/strict";
import { test } from "node:test";
import { sameTitles } from "@/lib/sameTitles";

test("the same titles in any order", () => {
  assert.equal(sameTitles(["a", "b"], ["b", "a"]), true);
});

test("a title added or removed makes them differ", () => {
  assert.equal(sameTitles(["a", "b", "c"], ["a", "b"]), false);
  assert.equal(sameTitles(["a"], ["a", "b"]), false);
  assert.equal(sameTitles(["a", "c"], ["a", "b"]), false);
});

test("the user's own title makes them differ", () => {
  assert.equal(sameTitles(["a", undefined], ["a"]), false);
});
