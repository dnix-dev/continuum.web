import assert from "node:assert/strict";
import { test } from "node:test";
import { orderDiffers } from "@/lib/orderDiffers";

test("the same order is not a difference", () => {
  assert.equal(orderDiffers(["a", "b", "c"], ["a", "b", "c"]), false);
});

test("titles in another order are a difference", () => {
  assert.equal(orderDiffers(["a", "b", "c"], ["b", "a", "c"]), true);
});

test("a title only one has is not a difference", () => {
  // The copy has its own "x"; the creator has "c" the copy lacks.
  assert.equal(orderDiffers(["a", "b", "c"], ["a", "x", "b"]), false);
  assert.equal(orderDiffers(["a", "b", "c"], ["b", "x", "a"]), true);
});

test("no shared titles is no difference", () => {
  assert.equal(orderDiffers(["a"], ["b"]), false);
  assert.equal(orderDiffers([], []), false);
});
