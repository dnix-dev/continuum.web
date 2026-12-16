import assert from "node:assert/strict";
import { test } from "node:test";
import { skipSummary } from "@/lib/skipSummary";
import type { Entry } from "@/types/media";

const chapters: Entry[] = [1, 2, 3, 4].map((number) => ({
  id: String(number),
  title: `Chapter ${number}`,
  number,
  watched: false,
}));

test("a run of chapters names both ends", () => {
  assert.equal(
    skipSummary("manga", chapters, chapters.slice(1)),
    "Chapters 2 to 4 will be marked as skipped (3 in all).",
  );
});

test("chapters with gaps are counted between the ends", () => {
  assert.equal(
    skipSummary("manga", chapters, [chapters[0], chapters[3]]),
    "2 chapters between 1 and 4 will be marked as skipped.",
  );
});
