import assert from "node:assert/strict";
import { test } from "node:test";
import { titleFinishedInfo, titleStoppedInfo } from "@/lib/entries";
import type { MediaItem } from "@/types/media";

const item = (watched: boolean[], progressAt?: number): MediaItem => ({
  id: "t",
  type: "manga",
  title: "T",
  progressAt,
  entries: watched.map((mark, i) => ({
    id: String(i),
    title: String(i),
    watched: mark,
  })),
});

test("a title says when it last changed once anything is finished", () => {
  const when = Date.UTC(2026, 11, 1, 12);
  assert.equal(titleFinishedInfo(item([false, false], when)), null);
  assert.match(
    titleFinishedInfo(item([true, false], when))!,
    /^Last changed to read on Dec /,
  );
  assert.equal(titleFinishedInfo(item([true, false])), null);
  assert.equal(titleFinishedInfo(item([true])), "Read, date not recorded");
});

test("a partly watched film says where you stopped", () => {
  const films: MediaItem = { ...item([false, false]), type: "collection" };
  assert.equal(titleStoppedInfo(films), null);
  Object.assign(films.entries[1], { position: 50, runtime: 103 });
  assert.equal(titleStoppedInfo(films), "1: stopped at 50m of 1h 43m");
  const one: MediaItem = { ...item([false]), type: "movie" };
  Object.assign(one.entries[0], {
    position: 50,
    positionAt: "2026-12-01T12:00:00Z",
  });
  assert.match(titleStoppedInfo(one)!, /^Stopped at 50m · Dec /);
});

test("a series says when it last changed as soon as anything is watched", () => {
  const show: MediaItem = { ...item([true, false], Date.UTC(2026, 11, 1, 12)) };
  show.type = "series";
  assert.match(titleFinishedInfo(show)!, /^Last changed to watched on Dec /);
  assert.equal(titleFinishedInfo({ ...show, progressAt: undefined }), null);
  Object.assign(show.entries[1], { season: 1, number: 2, position: 20 });
  assert.match(titleStoppedInfo(show)!, /^S1 · E2 .*stopped at 20m$/);
});
