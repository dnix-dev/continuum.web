import assert from "node:assert/strict";
import { test } from "node:test";
import { allow, LIMITS } from "@/server/rateLimit";
import { createQueue, QueueFull } from "@/server/search/queue";

test("one person's searches are limited each minute", () => {
  const start = 1_000_000;
  for (let i = 0; i < LIMITS.search; i++) {
    assert.ok(allow("a", "search", start + i));
  }
  assert.ok(!allow("a", "search", start + 100));
  // Others, and other kinds of request, aren't affected.
  assert.ok(allow("b", "search", start + 100));
  assert.ok(allow("a", "details", start + 100));
  assert.ok(allow("a", "search", start + 60_000));
});

test("a queue that is too long turns callers away", async () => {
  const turn = createQueue(40);
  const started = Date.now();
  await turn(0); // free, so no wait
  const second = turn(1000);
  await assert.rejects(turn(10), QueueFull);
  await second;
  assert.ok(Date.now() - started >= 35);
});
