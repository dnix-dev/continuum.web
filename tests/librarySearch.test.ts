import assert from "node:assert/strict";
import { test } from "node:test";
import { matchingRelease, searchLibrary } from "@/lib/librarySearch";
import type { MediaItem } from "@/types/media";

const title = (id: string, name: string, groupId?: string): MediaItem => ({
  id,
  type: "series",
  title: name,
  groupId,
  entries: [],
});

test("finds your titles by name, group or note, ignoring case and accents", () => {
  const library = [
    title("a", "Bon Appétit, Your Majesty"),
    title("b", "THE LAST ATTACK", "g"),
    { ...title("c", "Inception"), notes: "Recommended by Zoë, watch twice" },
  ];
  const found = (query: string) =>
    searchLibrary(library, { g: "Attack on Titan" }, query).map((i) => i.id);
  assert.deepEqual(found("appetit"), ["a"]);
  assert.deepEqual(found("titan"), ["b"]);
  assert.deepEqual(found("  INCEP "), ["c"]);
  assert.deepEqual(found("zoe"), ["c"]);
  assert.deepEqual(found("zzz"), []);
  assert.deepEqual(found("  "), []);
});

test("finds a collection by a film inside it, but not a show by an episode", () => {
  const entries = [{ id: "1", title: "Frozen Fever", watched: false }];
  const set: MediaItem = {
    ...title("s", "Frozen Collection"),
    type: "collection",
    entries,
  };
  const show = { ...title("t", "Some Show"), entries };
  assert.deepEqual(
    searchLibrary([set, show], {}, "fever").map((i) => i.id),
    ["s"],
  );
  assert.equal(matchingRelease(set, "FEVER"), "Frozen Fever");
  assert.equal(matchingRelease(show, "fever"), undefined);
});
