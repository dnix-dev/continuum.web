import assert from "node:assert/strict";
import { test } from "node:test";
import { progressLabel } from "@/lib/progressLabel";
import type { MediaItem } from "@/types/media";

const item = (
  type: MediaItem["type"],
  parts: { number?: number; watched: boolean }[],
): MediaItem => ({
  id: "x",
  type,
  title: "x",
  entries: parts.map((part, i) => ({ id: String(i), title: "e", ...part })),
});

test("a finished title says Finished", () => {
  assert.deepEqual(
    progressLabel(item("manga", [{ number: 1, watched: true }])),
    {
      text: "Finished",
      done: true,
    },
  );
});

test("chapters and episodes name the furthest one marked", () => {
  const chapters = item("manhwa", [
    { number: 1, watched: true },
    { number: 19, watched: true },
    { number: 20, watched: false },
  ]);
  assert.equal(progressLabel(chapters).text, "Ch. 19");
  const episodes = item("series", [
    { number: 1, watched: true },
    { number: 2, watched: false },
  ]);
  assert.equal(progressLabel(episodes).text, "Ep. 1");
  assert.equal(
    progressLabel(
      item("manga", [
        { number: 552.5, watched: true },
        { number: 553, watched: false },
      ]),
    ).text,
    "Ch. 552.5",
  );
});

test("films and collections say how many of how many", () => {
  const collection = item("collection", [
    { watched: true },
    { watched: true },
    { watched: false },
  ]);
  assert.equal(progressLabel(collection).text, "2 of 3");
});
