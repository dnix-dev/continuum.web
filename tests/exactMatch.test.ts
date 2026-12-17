import assert from "node:assert/strict";
import { test } from "node:test";
import { exactOnly, sameAsTyped } from "@/lib/exactMatch";
import type { SearchResult } from "@/types/media";

const result = (title: string): SearchResult =>
  ({ id: `tmdb:tv:${title}`, title, type: "series" }) as SearchResult;

test("exact: the whole title must be the typed words", () => {
  assert.equal(sameAsTyped("death note", "Death Note"), true);
  assert.equal(sameAsTyped("  Death   Note ", "death note"), true);
  assert.equal(sameAsTyped("death note", "Death Note Rewrite"), false);
  assert.equal(sameAsTyped("death", "Death Note"), false);
});

test("exact: no spacing, joining or punctuation forgiveness", () => {
  assert.equal(sameAsTyped("deathnote", "Death Note"), false);
  assert.equal(sameAsTyped("spiderman", "Spider-Man"), false);
  assert.equal(sameAsTyped("amelie", "Amélie"), false);
  assert.equal(sameAsTyped("Blade Runner 2049", "Blade Runner"), false);
  assert.equal(sameAsTyped("Blade Runner 2049", "Blade Runner 2049"), true);
});

test("exact: empty words match nothing", () => {
  assert.equal(sameAsTyped("   ", ""), false);
  assert.deepEqual(exactOnly("", [result("")]), []);
});

test("exact: only matching results are kept", () => {
  const kept = exactOnly("Chronicle", [
    result("Chronicle"),
    result("Zorblax Chronicle"),
    result("Chronicles of Narnia"),
  ]);
  assert.deepEqual(
    kept.map((one) => one.title),
    ["Chronicle"],
  );
});
