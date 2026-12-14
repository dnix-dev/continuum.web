import assert from "node:assert/strict";
import { test } from "node:test";
import { loosely } from "@/server/search/forgiving";

// A source that matches words as given, like TMDB: only a title that starts with them.
const TITLES = ["Death Note", "Death Note Relight", "Avengers: Endgame"];
const source = async (query: string) =>
  TITLES.filter((title) => title.toLowerCase().startsWith(query.toLowerCase()));
const holds = (term: string) => (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .includes(term.replace(/\s/g, ""));

test("a word typed as one is found by its first letters", async () => {
  const found = await loosely("deathnote", source, {
    matches: holds("deathnote"),
  });
  assert.deepEqual(found, ["Death Note", "Death Note Relight"]);
});

test("a good first answer is kept as it is, with no second look", async () => {
  let asked = 0;
  const counting = async (query: string) => {
    asked++;
    return source(query);
  };
  const found = await loosely("death", counting, { matches: holds("death") });
  assert.equal(asked, 1);
  assert.deepEqual(found, ["Death Note", "Death Note Relight"]);
});

test("with nothing to check against, an empty answer is tried again, and repeats are dropped", async () => {
  const found = await loosely("avengersendgame", source, {
    key: (title) => title,
  });
  assert.deepEqual(found, ["Avengers: Endgame"]);
});

test("a failing second look leaves the first answer", async () => {
  const flaky = async (query: string) => {
    if (query === "death") throw new Error("down");
    return [];
  };
  assert.deepEqual(await loosely("deathnote", flaky), []);
});
