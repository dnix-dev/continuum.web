import assert from "node:assert/strict";
import { test } from "node:test";
import { chapterTotal, synopsis, toSeries } from "@/server/search/mangaupdates";
import { rankResults } from "@/server/search/rank";
import { plainText, rated } from "@/server/search/text";
import { mergeRows } from "@/server/library/rows";
import type { CatalogEntry, UserEntry } from "@/generated/prisma/client";
import type { SearchResult } from "@/types/media";

const series = (extra: object) => ({ series_id: 1, ...extra });

test("adult titles and other kinds are left out", () => {
  assert.equal(
    toSeries(series({ title: "A &amp; B (Novel)", type: "Novel" }))?.title,
    "A & B",
  );
  assert.equal(toSeries(series({ type: "Doujinshi" })), undefined);
  assert.equal(toSeries(series({ type: "Artbook" })), undefined);
  for (const genre of ["Adult", "Hentai", "Smut", "Doujinshi"]) {
    const hidden = series({ type: "Manhwa", genres: [{ genre }] });
    assert.equal(toSeries(hidden), undefined, genre);
  }
});

test("the chapter total takes the better of two counts", () => {
  const total = (type: string, latest: number, status: string) =>
    chapterTotal(series({ type, latest_chapter: latest, status }));
  assert.equal(total("Manga", 1200, "116 Volumes (Ongoing)"), 1200);
  assert.equal(total("Manhwa", 315, "Prologue + 317 Chapters (Ongoing)"), 317);
  assert.equal(total("Manhua", 0, "65 Chapters + Prologue"), 65);
  // A novel's "latest chapter" counts translations, so it isn't used.
  assert.equal(
    total("Novel", 40, "8  Volumes / 1,394 Main Story Chapters + 36 Side"),
    1394,
  );
  assert.equal(total("Novel", 40, "6 Volumes (Ongoing)"), 0);
});

test("their markup is turned into plain words", () => {
  assert.equal(
    plainText("**From** [Yen](https://x.test): <br>Jinwoo&#039;s"),
    "From Yen: Jinwoo's",
  );
});

test("a description stops before its links to reading sites", () => {
  assert.equal(
    synopsis(
      "From Yen Press:  \nA hunter.\n\n**Original Webtoon:**  \n[A](https://a.test)",
    ),
    "From Yen Press:  \nA hunter.".replace("  ", " "),
  );
});

test("exact names from both sides come first", () => {
  const make = (id: string, title: string) =>
    ({ id, title, type: "series" }) as SearchResult;
  const ranked = rankResults(
    "solo leveling",
    [make("a", "Solo Leveling"), make("b", "Other")],
    [make("c", "Solo Leveling"), make("d", "Solo Leveling: Arise")],
  );
  assert.deepEqual(
    ranked.map((result) => result.id),
    ["a", "c", "b", "d"],
  );
});

const chapter = (number: number) =>
  ({
    id: `c${number}`,
    number,
    title: `Chapter ${number}`,
    sortKey: number * 1000,
  }) as unknown as CatalogEntry;

const own = (number: number) =>
  ({
    id: `u${number}`,
    catalogEntryId: null,
    number,
    sortKey: number * 1000,
    watched: true,
    hidden: false,
  }) as unknown as UserEntry;

const numbers = (...args: Parameters<typeof mergeRows>) =>
  mergeRows(...args).map((row) => row.id);

test("a chapter you added isn't listed twice once the source has it", () => {
  assert.deepEqual(numbers("manhwa", [chapter(1), chapter(2)], [own(2)]), [
    "c1",
    "u2",
  ]);
});

test("a lowered total holds until the source goes past its own", () => {
  const trim = { limit: 1, of: 3 };
  const three = [chapter(1), chapter(2), chapter(3)];
  assert.deepEqual(numbers("manga", three, [], trim), ["c1"]);
  assert.deepEqual(numbers("manga", [...three, chapter(4)], [], trim), [
    "c1",
    "c2",
    "c3",
    "c4",
  ]);
});

test("a score needs enough votes, where they are counted", () => {
  assert.equal(rated(8.373, 40877), 8.4);
  assert.equal(rated(9.9, 2), undefined);
  assert.equal(rated(9.2), 9.2);
  assert.equal(rated(0, 500), undefined);
  assert.equal(rated(null), undefined);
});
