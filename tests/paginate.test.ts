import assert from "node:assert/strict";
import { test } from "node:test";
import { paginate } from "@/lib/paginate";

const items = Array.from({ length: 30 }, (_, i) => i + 1);

test("a page holds its share and says where it sits", () => {
  const two = paginate(items, 2, 12);
  assert.deepEqual(two.items, items.slice(12, 24));
  assert.equal(two.pages, 3);
  assert.equal(two.from, 13);
  assert.equal(two.to, 24);
});

test("the last page is the short one", () => {
  const last = paginate(items, 3, 12);
  assert.equal(last.items.length, 6);
  assert.equal(last.to, 30);
});

test("a page out of range falls back, and nothing is one empty page", () => {
  assert.equal(paginate(items, 99, 12).page, 3);
  assert.equal(paginate(items, 0, 12).page, 1);
  const none = paginate([], 1, 12);
  assert.equal(none.pages, 1);
  assert.equal(none.from, 0);
});
