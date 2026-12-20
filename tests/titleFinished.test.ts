import assert from "node:assert/strict";
import { test } from "node:test";
import {
  finishedInfo,
  lastChangedInfo,
  lastChangedLabel,
  titleLastInfo,
} from "@/lib/entries";
import type { MediaItem, MediaType } from "@/types/media";

const item = (
  type: MediaType,
  names: string[],
  extra: Partial<MediaItem> = {},
): MediaItem => ({
  id: "t",
  type,
  title: "T",
  entries: names.map((title, i) => ({
    id: String(i),
    title,
    number: i + 1,
    watched: false,
  })),
  ...extra,
});

const day = (date: number) => `2026-12-0${date}T12:00:00Z`;

test("nothing is said before anything is marked or stopped", () => {
  assert.equal(titleLastInfo(item("movie", ["A"])), null);
  // Marked in bulk or added as done, with no time to give.
  const done = item("manga", ["Chapter 1"]);
  done.entries[0].watched = true;
  assert.equal(titleLastInfo(done), "Read, date not recorded");
});

test("the newer of the last mark and the stopping time is shown", () => {
  const films = item("collection", ["Frozen II", "Frozen Fever"]);
  const [two, fever] = films.entries;
  Object.assign(two, { position: 62, runtime: 103, positionAt: day(1) });
  assert.match(
    titleLastInfo(films)!,
    /^Frozen II: stopped at 1h 2m of 1h 43m · Dec 1/,
  );

  // Watching another film afterwards takes its place.
  Object.assign(fever, { watched: true, watchedAt: day(2) });
  films.progressAt = Date.parse(day(2));
  assert.match(
    titleLastInfo(films)!,
    /^Frozen Fever: last changed to watched on Dec 2/,
  );

  // And a later stopping time takes it back.
  two.positionAt = day(3);
  assert.match(titleLastInfo(films)!, /^Frozen II: stopped at /);
});

test("a single film, or a bulk mark, names no entry", () => {
  const one = item("movie", ["A"], { progressAt: Date.parse(day(2)) });
  Object.assign(one.entries[0], { watched: true, watchedAt: day(2) });
  assert.match(titleLastInfo(one)!, /^Last changed to watched on Dec 2/);

  const bulk = item("series", ["One", "Two"], {
    progressAt: Date.parse(day(2)),
  });
  bulk.entries.forEach((entry) => (entry.watched = true));
  assert.match(titleLastInfo(bulk)!, /^Last changed to watched on Dec 2/);
});

test("an entry's menu says when its stopping time was set", () => {
  const [entry] = item("movie", ["A"]).entries;
  assert.equal(finishedInfo("movie", entry), "Not watched yet");
  entry.position = 20;
  assert.equal(finishedInfo("movie", entry), "Stopped, date not recorded");
  entry.positionAt = day(1);
  assert.match(finishedInfo("movie", entry), /^Stopped Dec 1, 2026, /);
});

test("the line under a title's name says which entry was last marked", () => {
  const show = item("series", ["One", "Two", "Three"], {
    progressAt: Date.parse(day(2)),
  });
  Object.assign(show.entries[1], { watched: true, watchedAt: day(2) });
  assert.match(
    lastChangedInfo(show)!,
    /^Last changed to watched Episode 2 Two on <i>Dec 2/,
  );

  const book = item("manga", ["A", "B"], { progressAt: Date.parse(day(2)) });
  Object.assign(book.entries[0], { watched: true, watchedAt: day(2) });
  assert.match(
    lastChangedInfo(book)!,
    /^Last changed to read Chapter 1 A on <i>Dec 2/,
  );

  // A single film is already named above; a bulk mark names no entry.
  const film = item("movie", ["A"], { progressAt: Date.parse(day(2)) });
  Object.assign(film.entries[0], { watched: true, watchedAt: day(2) });
  assert.match(lastChangedInfo(film)!, /^Last changed to watched on <i>Dec 2/);
  assert.equal(lastChangedInfo(item("series", ["One"])), null);
});

test("entries tied on the time name the furthest one", () => {
  const show = item("series", ["One", "Two", "Three"], {
    progressAt: Date.parse(day(2)),
  });
  show.entries.forEach((entry) =>
    Object.assign(entry, { watched: true, watchedAt: day(2) }),
  );
  assert.match(lastChangedInfo(show)!, /watched Episode 3 Three on/);
  assert.equal(lastChangedLabel(show), "Episode 3 Three");
});
