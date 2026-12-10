import assert from "node:assert/strict";
import { test } from "node:test";
import { entryRanges, missingEntries, missingFilms } from "@/lib/addedEntries";

const entry = (number: number, season?: number) => ({
  number,
  season,
  title: "",
});

test("only the numbers the follower lacks, season by season", () => {
  const theirs = [entry(1, 1), entry(1, 2), entry(5)];
  assert.deepEqual(missingEntries(theirs, [{ season: 1, number: 1 }]), [
    entry(1, 2),
    entry(5),
  ]);
});

test("runs are joined", () => {
  assert.equal(
    entryRanges("chapter", [entry(202), entry(201), entry(203), entry(210)]),
    "Chapters 201–203, 210",
  );
  assert.equal(entryRanges("episode", [entry(3, 2)]), "Season 2 Episode 3");
});

test("a film is theirs already by its id or its name", () => {
  const theirs = [
    { title: "One", tmdbId: 1 },
    { title: "Two " },
    { title: "Three", tmdbId: 3 },
  ];
  assert.deepEqual(
    missingFilms(theirs, [{ title: "Uno", tmdbId: 1 }, { title: "two" }]),
    [{ title: "Three", tmdbId: 3 }],
  );
});
