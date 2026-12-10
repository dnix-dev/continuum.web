import assert from "node:assert/strict";
import { test } from "node:test";
import { hasBlockedWord } from "@/lib/blockedWords";

test("plain and lightly disguised words are caught", () => {
  for (const text of [
    "Fuck this list",
    "my SH1T picks",
    "f u c k",
    "fuuuuck",
    "Putang ina mo",
    "mga GAGO",
    "b!tches",
  ]) {
    assert.equal(hasBlockedWord(text), true, text);
  }
});

test("innocent words and titles pass", () => {
  for (const text of [
    "Scunthorpe",
    "Assassination Classroom",
    "Dick Tracy",
    "Shitake mushrooms",
    "Computation",
    "Favorites 2024",
    "Top 10!",
    "Puss in Boots",
  ]) {
    assert.equal(hasBlockedWord(text), false, text);
  }
});
