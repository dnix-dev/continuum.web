import assert from "node:assert/strict";
import { test } from "node:test";
import { looseIncludes } from "@/lib/titleMatch";

test("matches in any spacing, case and accent", () => {
  assert.equal(looseIncludes("Death Note", "deathnote"), true);
  assert.equal(looseIncludes("Deathnote", "death note"), true);
  assert.equal(looseIncludes("One-Punch Man", "one punch"), true);
  assert.equal(looseIncludes("Bon Appétit", "appetit"), true);
});

test("needs three letters to reach across spaces, and finds nothing for nothing", () => {
  assert.equal(looseIncludes("Death Note", "hn"), false);
  assert.equal(looseIncludes("Death Note", "   "), false);
  assert.equal(looseIncludes("Death Note", "tomato"), false);
});
