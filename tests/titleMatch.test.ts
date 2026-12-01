import assert from "node:assert/strict";
import { test } from "node:test";
import {
  joinedWords,
  looksFound,
  plain,
  similarity,
  spellingTries,
  splitYear,
} from "@/lib/titleMatch";

test("a year after the words is taken as the year", () => {
  assert.deepEqual(splitYear("obsession 2026"), {
    words: "obsession",
    year: 2026,
  });
  assert.deepEqual(splitYear("the thing (1982)"), {
    words: "the thing",
    year: 1982,
  });
  assert.equal(splitYear("1917"), undefined);
  assert.equal(splitYear("apollo 13"), undefined);
});

test("case, accents and punctuation don't count", () => {
  assert.equal(plain("Pokémon: The Movie"), "pokemonthemovie");
});

test("typos are near, other titles aren't", () => {
  assert.ok(similarity("brekaing bad", "Breaking Bad") >= 0.85);
  assert.ok(similarity("inceptoin", "Inception") >= 0.85);
  assert.ok(similarity("obssession", "Obsession") >= 0.85);
  assert.ok(similarity("braking bad", "Bad Boys") < 0.75);
  assert.ok(looksFound("obsession", "Chained Obsession"));
  assert.ok(!looksFound("obssession", "Object of Desire"));
});

test("a misspelling is retried a few likely ways", () => {
  assert.ok(spellingTries("obssession").includes("obsession"));
  assert.ok(spellingTries("brekaing bad").includes("bad"));
  assert.ok(spellingTries("inceptoin").includes("incep"));
  assert.ok(spellingTries("a bb cc dd ee ff gg").length <= 5);
});

test("a word typed with a space is also tried as one", () => {
  assert.equal(joinedWords("clay face"), "clayface");
  assert.equal(joinedWords("bat man"), "batman");
  assert.equal(joinedWords("clayface"), undefined);
  assert.equal(joinedWords("the lord of the rings"), undefined);
  assert.equal(similarity("clay face", "Clayface"), 1);
});
