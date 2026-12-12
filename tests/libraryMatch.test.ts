import assert from "node:assert/strict";
import { test } from "node:test";
import { isInLibrary } from "@/lib/libraryMatch";

const held = {
  sourceId: "tmdb:movie:1496696",
  type: "movie" as const,
  title: "Breeders",
  year: 2026,
};
const result = (id: string) => ({
  id,
  type: "movie" as const,
  title: "Breeders",
  year: 2026,
});

test("the same page is the same title", () => {
  assert.equal(isInLibrary(held, result("tmdb:movie:1496696")), true);
});

test("another page of the same source is another title, whatever its name and year", () => {
  assert.equal(isInLibrary(held, result("tmdb:movie:1665393")), false);
});

test("a title typed in by hand still matches by name and year", () => {
  const typed = { type: "movie" as const, title: "Breeders", year: 2026 };
  assert.equal(isInLibrary(typed, result("tmdb:movie:1665393")), true);
});

test("the same name and year from another source still counts as held", () => {
  assert.equal(isInLibrary(held, result("tvmaze:tv:55")), true);
  assert.equal(
    isInLibrary(held, { ...result("tvmaze:tv:55"), year: 2025 }),
    false,
  );
});

test("a film also matches a collection of the same name", () => {
  const collection = {
    sourceId: "tmdb:collection:9",
    type: "collection" as const,
    title: "Breeders",
    year: 2026,
  };
  assert.equal(isInLibrary(collection, result("tmdb:movie:1665393")), true);
});
