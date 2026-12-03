import assert from "node:assert/strict";
import { test } from "node:test";
import { compareCollection } from "../src/lib/collectionCheck";

const entry = (id: string, title: string, tmdbId?: number) => ({
  id,
  title,
  tmdbId,
  watched: false,
});

test("a list that matches has nothing missing or out of date", () => {
  const result = compareCollection(
    [entry("a", "Frozen", 1), entry("b", "Frozen II", 2)],
    [
      { tmdbId: 1, title: "Frozen" },
      { tmdbId: 2, title: "frozen  II" },
    ],
  );
  assert.deepEqual(result, { missing: [], outdated: [] });
});

test("a film that is not in the list is missing", () => {
  const { missing } = compareCollection(
    [entry("a", "Frozen", 1)],
    [
      { tmdbId: 1, title: "Frozen" },
      { tmdbId: 2, title: "Frozen II" },
    ],
  );
  assert.deepEqual(
    missing.map((film) => film.tmdbId),
    [2],
  );
});

test("a film typed in by hand with the same name is not missing", () => {
  const { missing } = compareCollection(
    [entry("a", "Frozen II")],
    [{ tmdbId: 2, title: "Frozen II" }],
  );
  assert.equal(missing.length, 0);
});

test("a title TMDB now names differently is out of date", () => {
  const { outdated } = compareCollection(
    [entry("a", "Untitled Film", 7)],
    [{ tmdbId: 7, title: "The Real Name" }],
  );
  assert.deepEqual(
    outdated.map((one) => [one.entry.id, one.title]),
    [["a", "The Real Name"]],
  );
});
