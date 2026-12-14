import assert from "node:assert/strict";
import test from "node:test";

test("three checks by hand are free, then the wait starts", async () => {
  const { holdOf, markDone, HAND_FREE, HAND_WAIT_MS } =
    await import("@/server/rateLimit");
  const key = `sync:a:${Math.random()}`;
  const now = 1_000_000;
  assert.equal(HAND_FREE, 3);
  assert.equal(HAND_WAIT_MS, 30_000);
  for (let press = 0; press < 3; press++) {
    assert.deepEqual(holdOf(key, now + press * 1000), { ok: true });
    markDone(key, now + press * 1000);
  }
  const fourth = holdOf(key, now + 4_000);
  assert.equal(fourth.ok, false);
  // Held until the first of the three is 30 seconds old.
  if (!fourth.ok) assert.equal(fourth.seconds, 26);
  assert.deepEqual(holdOf(key, now + 30_000), { ok: true });
});

test("a check that did not work is not counted", async () => {
  const { holdOf, markDone } = await import("@/server/rateLimit");
  const key = `title:a:${Math.random()}`;
  const now = 2_000_000;
  // Looking costs nothing: only markDone counts.
  for (let look = 0; look < 10; look++) {
    assert.deepEqual(holdOf(key, now + look), { ok: true });
  }
  markDone(key, now);
  assert.deepEqual(holdOf(key, now + 1), { ok: true });
});

test("another title or another person is not held up", async () => {
  const { holdOf, markDone } = await import("@/server/rateLimit");
  const stamp = Math.random();
  const now = 3_000_000;
  for (let press = 0; press < 3; press++) markDone(`sync:a:${stamp}`, now);
  assert.equal(holdOf(`sync:a:${stamp}`, now + 1).ok, false);
  assert.equal(holdOf(`sync:a:${stamp}-other`, now + 1).ok, true);
  assert.equal(holdOf(`sync:b:${stamp}`, now + 1).ok, true);
});
