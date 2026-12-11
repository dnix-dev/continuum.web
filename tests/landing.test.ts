import assert from "node:assert/strict";
import { test } from "node:test";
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
