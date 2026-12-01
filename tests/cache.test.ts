import assert from "node:assert/strict";
import { test } from "node:test";
import { cached } from "@/server/search/cache";

test("the same question is asked once", async () => {
  let asked = 0;
  const ask = async () => ++asked;
  const both = await Promise.all([cached("a", ask), cached("a", ask)]);
  assert.deepEqual(both, [1, 1]);
  assert.equal(await cached("a", ask), 1);
  assert.equal(await cached("b", ask), 2);
});

test("a failure is asked again", async () => {
  await assert.rejects(cached("c", () => Promise.reject(new Error("down"))));
  assert.equal(await cached("c", async () => "up"), "up");
});
