import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { duration } from "@/lib/titleInfo";

if (existsSync(".env")) process.loadEnvFile(".env");

test("minutes read as hours and minutes", () => {
  assert.equal(duration(134), "2h 14m");
  assert.equal(duration(120), "2h");
  assert.equal(duration(45), "45m");
  assert.equal(duration(0), undefined);
  assert.equal(duration(null), undefined);
});

test("only what the source has is listed, as plain text", async () => {
  const { fromTmdb, fromTvmaze } = await import("@/server/search/info");
  assert.deepEqual(
    fromTmdb("movie", { runtime: 90, genres: [{ name: "Drama" }] }),
    {
      overview: undefined,
      facts: [
        { label: "Duration", value: "1h 30m" },
        { label: "Genres", value: "Drama" },
      ],
    },
  );
  assert.equal(
    fromTvmaze({ summary: "<p><b>Tom</b> &amp; Jerry</p>" }).overview,
    "Tom & Jerry",
  );
});
