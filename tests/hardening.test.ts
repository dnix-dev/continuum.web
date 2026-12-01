import assert from "node:assert/strict";
import { test } from "node:test";
import { allow, LIMITS, PER_ADDRESS } from "@/server/rateLimit";
import { createQueue, QueueFull } from "@/server/search/queue";

test("one person's searches are limited each minute", () => {
  const start = 1_000_000;
  for (let i = 0; i < LIMITS.search; i++) {
    assert.ok(allow("a", "search", null, start + i));
  }
  assert.ok(!allow("a", "search", null, start + 100));
  // Others, and other kinds of request, aren't affected.
  assert.ok(allow("b", "search", null, start + 100));
  assert.ok(allow("a", "details", null, start + 100));
  assert.ok(allow("a", "search", null, start + 60_000));
});

test("many accounts at one address share a limit", () => {
  const start = 2_000_000;
  const address = "203.0.113.7";
  for (let account = 0; account < PER_ADDRESS; account++) {
    for (let i = 0; i < LIMITS.search; i++) {
      assert.ok(allow(`m${account}`, "search", address, start + i));
    }
  }
  assert.ok(!allow("new-account", "search", address, start + 100));
  // Being turned away for the address doesn't use up the account's own share.
  assert.ok(allow("new-account", "search", "203.0.113.8", start + 100));
  assert.ok(allow("new-account", "search", address, start + 60_100));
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
