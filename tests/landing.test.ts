import assert from "node:assert/strict";
import { test } from "node:test";
import { chapterExample } from "@/lib/chapterExample";
import { mixSlides } from "@/lib/landingMix";
import type { TrendingTitle } from "@/lib/landingData";
import { pickPopular } from "@/server/search/trendingReading";

const slide = (id: string, title = id) => ({ id, title }) as TrendingTitle;
const ids = (list: TrendingTitle[]) => list.map((title) => title.id).join("");

test("the slider takes turns, and fills gaps from the other side", () => {
  const watch = ["a", "b", "c", "d", "e", "f"].map((id) => slide(id));
  const read = ["x", "y", "z"].map((id) => slide(id));
  assert.equal(ids(mixSlides(watch, read)), "axbycz");
  assert.equal(ids(mixSlides(watch, [])), "abcdef");
  assert.equal(ids(mixSlides(watch, [read[0]])), "axbcde");
  assert.equal(ids(mixSlides([], read)), "xyz");
});

test("a name is shown once, and another title takes its place", () => {
  const watch = [slide("a", "One Piece"), slide("b", "one piece"), slide("c")];
  const read = [slide("x", "One Piece"), slide("y"), slide("z")];
  assert.equal(ids(mixSlides(watch, read)), "aycz");
});

test("the front page takes only well known titles for everyone", () => {
  const series = (id: number, extra: object) => ({
    series_id: id,
    title: `T${id}`,
    type: "Manga",
    rating_votes: 100,
    image: { url: { original: "https://cdn.mangaupdates.com/image/a.jpg" } },
    ...extra,
  });
  const list = [
    series(1, { genres: [{ genre: "Ecchi" }] }),
    series(2, { genres: [{ genre: "Adult" }] }),
    series(3, { image: undefined }),
    series(4, { rating_votes: 3 }),
    series(5, { type: "Manhwa" }),
    series(6, {}),
  ];
  assert.equal(pickPopular(list, "manga", 50)?.id, "mangaupdates:series:6");
  assert.equal(pickPopular(list, "novel", 20), undefined);
});

test("the chapter example is part way through a real count", () => {
  assert.deepEqual(chapterExample(200), {
    next: 142,
    ranges: [
      { title: "Chapters 1–100", read: 100, size: 100 },
      { title: "Chapters 101–200", read: 41, size: 100 },
    ],
  });
  assert.deepEqual(chapterExample(80), {
    next: 57,
    ranges: [{ title: "Chapters 1–80", read: 56, size: 80 }],
  });
  const long = chapterExample(1200);
  assert.equal(long.next, 847);
  assert.deepEqual(long.ranges[1], {
    title: "Chapters 801–900",
    read: 46,
    size: 100,
  });
});
