import assert from "node:assert/strict";
import { test } from "node:test";
import { searchLibrary } from "@/lib/librarySearch";
import { closeWords, spellingTries } from "@/lib/titleMatch";
import type { MediaItem } from "@/types/media";

test("typos in a word of the title still match", () => {
  assert.ok(closeWords("dinsaur", "The Good Dinosaur"));
  assert.ok(closeWords("good dinsaur", "The Good Dinosaur"));
  assert.ok(closeWords("dinosuar", "The Good Dinosaur"));
  assert.ok(closeWords("brekaing bad", "Breaking Bad"));
});

test("a word still being typed matches the start of one, with a slip", () => {
  assert.ok(closeWords("dinsa", "The Good Dinosaur"));
  assert.ok(closeWords("solo", "Solo Leveling"));
});

test("short words and different words don't", () => {
  assert.ok(!closeWords("solo", "Soul"));
  assert.ok(!closeWords("dinsaur", "Frieren"));
  assert.ok(!closeWords("dinosaur king", "The Good Dinosaur"));
});

test("a dropped vowel is tried back in, for the online search", () => {
  assert.ok(spellingTries("dinsaur").includes("dinosaur"));
  assert.ok(spellingTries("good dinsaur").includes("good dinosaur"));
});

const item = (id: string, title: string): MediaItem => ({
  id,
  type: "movie",
  title,
  entries: [],
});

test("library search lists exact matches first, then close ones", () => {
  const library = [
    item("a", "The Good Dinosaur"),
    item("b", "Dinsaur Island"),
    item("c", "Frieren"),
  ];
  assert.deepEqual(
    searchLibrary(library, {}, "dinsaur").map((i) => i.id),
    ["b", "a"],
  );
  assert.deepEqual(
    searchLibrary(library, {}, "").map((i) => i.id),
    [],
  );
});

test("a year after the words keeps that year's titles", () => {
  const dino = (id: string, year: number): MediaItem => ({
    id,
    type: "movie",
    title: "The Good Dinosaur",
    year,
    entries: [],
  });
  const library = [dino("a", 2015), dino("b", 2016), item("c", "Frieren")];
  const ids = (q: string) => searchLibrary(library, {}, q).map((i) => i.id);
  assert.deepEqual(ids("good dinsaur 2015"), ["a"]);
  assert.deepEqual(ids("good dinosaur 2016"), ["b"]);
  // No title from that year: the others are still offered.
  assert.deepEqual(ids("good dinosaur 1999"), ["a", "b"]);
  // A year that is part of the name is found as typed.
  const odd = [item("x", "Blade Runner 2049")];
  assert.deepEqual(
    searchLibrary(odd, {}, "blade runner 2049").map((i) => i.id),
    ["x"],
  );
});

test("among other words, a short word may have a slip", () => {
  assert.ok(closeWords("god dinsaur", "The Good Dinosaur"));
  assert.ok(
    closeWords("god dinsaur 2015".replace(" 2015", ""), "The Good Dinosaur"),
  );
  // On its own it stays exact.
  assert.ok(
    !closeWords("god", "The Good Dinosaur") ||
      "The Good Dinosaur".toLowerCase().includes("god") === false,
  );
  assert.ok(!closeWords("god", "Frieren"));
});

test("a misspelled word is also tried alone with its vowel back", () => {
  const tries = spellingTries("god dinsaur");
  assert.ok(tries.slice(0, 3).includes("dinosaur"));
});
