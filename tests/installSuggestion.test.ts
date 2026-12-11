import assert from "node:assert/strict";
import { test } from "node:test";
import { QUIET_DAYS, shouldSuggest } from "@/lib/installSuggestion";

const DAY = 86_400_000;
const now = Date.UTC(2026, 11, 11);

test("installing is not suggested on the first visit", () => {
  assert.equal(shouldSuggest(1, 0, now), false);
  assert.equal(shouldSuggest(2, 0, now), true);
});

test("after being turned down it waits", () => {
  assert.equal(shouldSuggest(5, now - DAY, now), false);
  assert.equal(shouldSuggest(5, now - QUIET_DAYS * DAY, now), true);
});
