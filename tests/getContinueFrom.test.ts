import assert from "node:assert/strict";
import { test } from "node:test";
import { getContinueFrom } from "@/lib/getContinueFrom";
import type { MediaItem } from "@/types/media";

/** "x.." means the first entry is watched and two are not. */
const item = (marks: string): MediaItem => ({
  id: "t",
  type: "series",
  title: "T",
  entries: [...marks].map((mark, i) => ({
    id: String(i),
    title: String(i),
    watched: mark === "x",
  })),
});

const cases: [marks: string, next: string | undefined, why: string][] = [
  ["....", "0", "nothing watched starts at the first"],
  ["xx..", "2", "continues after the last watched"],
  ["x.x.", "3", "a skipped entry is not the next one"],
  ["..xx", "0", "falls back to the earliest unwatched"],
  ["xxxx", undefined, "nothing left when all are watched"],
];

for (const [marks, next, why] of cases) {
  test(why, () => assert.equal(getContinueFrom(item(marks))?.id, next));
}
