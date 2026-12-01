import assert from "node:assert/strict";
import { test } from "node:test";
import { isShortRuntime } from "@/lib/shortFilm";

test("40 minutes or less is a short film; unknown stays unknown", () => {
  assert.equal(isShortRuntime(8), true);
  assert.equal(isShortRuntime(40), true);
  assert.equal(isShortRuntime(41), false);
  for (const unknown of [0, null, undefined]) {
    assert.equal(isShortRuntime(unknown), undefined);
  }
});
