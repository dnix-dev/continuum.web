import assert from "node:assert/strict";
import { test } from "node:test";
import { pickJikanTrailer, pickTrailer, type TmdbVideo } from "@/lib/trailer";

const video = (over: Partial<TmdbVideo>): TmdbVideo => ({
  key: "abcdefghijk",
  site: "YouTube",
  type: "Trailer",
  official: true,
  iso_639_1: "en",
  published_at: "2024-01-01T00:00:00.000Z",
  ...over,
});
const link = (key: string) => `https://www.youtube.com/watch?v=${key}`;

test("no videos, no trailer", () => {
  assert.equal(pickTrailer([]), undefined);
});

test("a trailer beats a teaser", () => {
  assert.equal(
    pickTrailer([
      video({ key: "teaserKey11", type: "Teaser" }),
      video({ key: "trailerKey1", type: "Trailer" }),
    ]),
    link("trailerKey1"),
  );
});

test("a teaser is used when there is no trailer", () => {
  assert.equal(
    pickTrailer([video({ key: "teaserKey11", type: "Teaser" })]),
    link("teaserKey11"),
  );
});

test("official and English come first, then the newest", () => {
  assert.equal(
    pickTrailer([
      video({ key: "unofficial1", official: false }),
      video({ key: "otherLang11", iso_639_1: "fr" }),
      video({ key: "oldOfficial", published_at: "2020-01-01T00:00:00.000Z" }),
      video({ key: "newOfficial", published_at: "2025-01-01T00:00:00.000Z" }),
    ]),
    link("newOfficial"),
  );
});

test("only YouTube clips with a proper id are linked", () => {
  assert.equal(pickTrailer([video({ site: "Vimeo" })]), undefined);
  assert.equal(pickTrailer([video({ type: "Clip" })]), undefined);
  assert.equal(pickTrailer([video({ key: "short" })]), undefined);
  assert.equal(pickTrailer([video({ key: "bad key!!!!!" })]), undefined);
  assert.equal(pickTrailer([video({ key: "a&b=c<script>" })]), undefined);
});

test("an anime's trailer is the one whose name and year match", () => {
  const results = [
    {
      title: "Fool Night Season 2",
      year: 2025,
      trailer: { youtube_id: "aaaaaaaaaaa" },
    },
    {
      title: "Other",
      title_english: "Fool Night",
      year: 2025,
      trailer: { youtube_id: "bbbbbbbbbbb" },
    },
  ];
  assert.equal(
    pickJikanTrailer(results, "Fool Night!", 2025),
    link("bbbbbbbbbbb"),
  );
});

test("an anime with the wrong year, no match or a bad id gets no trailer", () => {
  const anime = {
    title: "Fool Night",
    year: 2010,
    trailer: { youtube_id: "aaaaaaaaaaa" },
  };
  assert.equal(pickJikanTrailer([anime], "Fool Night", 2025), undefined);
  assert.equal(pickJikanTrailer([anime], "Fool", 2010), undefined);
  assert.equal(
    pickJikanTrailer(
      [{ ...anime, trailer: { youtube_id: "x y" } }],
      "Fool Night",
      2010,
    ),
    undefined,
  );
});
