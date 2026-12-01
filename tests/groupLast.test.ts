import assert from "node:assert/strict";
import { test } from "node:test";
import { groupLastInfo } from "@/lib/group";
import type { MediaItem, MediaType } from "@/types/media";

const item = (
  title: string,
  type: MediaType,
  progressAt?: number,
): MediaItem => ({
  id: title,
  type,
  title,
  progressAt,
  entries: [
    { id: "1", title: "1", number: 1, watched: Boolean(progressAt) },
    { id: "2", title: "2", number: 2, watched: false },
  ],
});

test("a group tells of the title you last made progress on", () => {
  const older = item("Show", "series", Date.UTC(2026, 10, 1));
  const newer = item("Side Story", "manga", Date.UTC(2026, 11, 1));
  assert.equal(groupLastInfo([item("Show", "series")], "Show"), null);
  assert.match(
    groupLastInfo([older, newer], "Show")!,
    /^Side Story · Last changed to read on /,
  );
  // Named like the group, so its type is what tells it apart.
  assert.match(groupLastInfo([older], "Show")!, /^TV Series · Last changed /);

  // A stopping time set later counts as the latest.
  older.entries[1].position = 20;
  older.entries[1].positionAt = "2026-12-02T00:00:00Z";
  assert.match(groupLastInfo([older, newer], "Show")!, /stopped at 20m/);
});
