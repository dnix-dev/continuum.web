import assert from "node:assert/strict";
import { test } from "node:test";
import { timeAgo } from "@/lib/relativeTime";

const now = new Date(2026, 11, 3, 12, 0).getTime();
const ago = (ms: number) => timeAgo(now - ms, now);

test("says how long ago in the nearest whole unit", () => {
  assert.equal(ago(10_000), "just now");
  assert.equal(ago(5 * 60_000), "5 minutes ago");
  assert.equal(ago(3 * 3_600_000), "3 hours ago");
  assert.equal(ago(86_400_000), "yesterday");
  assert.equal(ago(2 * 86_400_000), "2 days ago");
});

test("past a week it gives the date", () => {
  assert.match(ago(20 * 86_400_000), /\d/);
});
