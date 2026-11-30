import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

test("only the sources' own pictures are accepted", async () => {
  const { safeImage } = await import("@/server/search/http");
  assert.equal(
    safeImage("https://image.tmdb.org/t/p/w342/a.jpg"),
    "https://image.tmdb.org/t/p/w342/a.jpg",
  );
  assert.equal(
    safeImage("http://static.tvmaze.com/a.jpg"),
    "https://static.tvmaze.com/a.jpg",
  );
  for (const bad of [
    "javascript:alert(1)",
    "https://evil.test/a.jpg",
    "https://image.tmdb.org.evil.test/a",
    "data:image/png;base64,x",
    "",
  ]) {
    assert.equal(safeImage(bad), undefined, bad);
  }
});

test(
  "result ids are strict, so they can't reach other addresses",
  { skip: !local && "no local database" },
  async () => {
    const { parseResultId } = await import("@/server/search");
    assert.deepEqual(parseResultId("tmdb:tv:1399"), {
      source: "TMDB",
      externalId: "tv:1399",
    });
    assert.deepEqual(parseResultId("tvmaze:tv:169"), {
      source: "TVMAZE",
      externalId: "tv:169",
    });
    for (const bad of [
      "tmdb:person:1",
      "tmdb:tv:1/../x",
      "tmdb:tv:abc",
      "jikan:anime:1",
      "sample:s-dune",
      "tvmaze:movie:1",
    ]) {
      assert.throws(() => parseResultId(bad), bad);
    }
  },
);

describe(
  "refreshing a stored title",
  { skip: !local && "no local database" },
  () => {
    test("adds new episodes and keeps removed ones for history", async () => {
      const { storeCatalog } = await import("@/server/search/catalog");
      const { db } = await import("@/server/db");
      const externalId = `tv:test-${Date.now().toString(36)}`;
      const entry = (n: number, title = `E${n}`) => ({
        externalId: `e${n}`,
        title,
        season: 1,
        number: n,
      });
      const base = {
        source: "TVMAZE" as const,
        externalId,
        type: "series" as const,
        title: "T",
      };
      try {
        const first = await storeCatalog({
          ...base,
          entries: [entry(1), entry(2)],
        });
        const second = await storeCatalog({
          ...base,
          title: "T2",
          entries: [entry(1, "Renamed"), entry(3)],
        });
        assert.equal(second.id, first.id);
        assert.equal(second.title, "T2");
        const rows = await db.catalogEntry.findMany({
          where: { titleId: first.id },
          orderBy: { externalId: "asc" },
        });
        assert.deepEqual(
          rows.map((r) => [r.externalId, r.title, r.removedAt !== null]),
          [
            ["e1", "Renamed", false],
            ["e2", "E2", true],
            ["e3", "E3", false],
          ],
        );
      } finally {
        await db.catalogTitle.deleteMany({ where: { externalId } });
        await db.$disconnect();
      }
    });
  },
);

test(
  "only dramas from the listed countries get a tag",
  { skip: !local && "no local database" },
  async () => {
    const { dramaTag } = await import("@/server/search/autoTag");
    const show = (country: string, ...genres: number[]) => ({
      origin_country: [country],
      genres: genres.map((id) => ({ id })),
    });
    assert.equal(dramaTag(show("KR", 18, 10765)), "K-Drama");
    assert.equal(dramaTag(show("CN", 10759, 18)), "C-Drama");
    assert.equal(dramaTag(show("JP", 18)), "J-Drama");
    assert.equal(dramaTag(show("TH", 18)), "Thai Drama");
    assert.equal(dramaTag(show("US", 18)), undefined);
    assert.equal(dramaTag(show("KR", 10764)), undefined, "reality show");
    assert.equal(dramaTag(show("JP", 16, 18)), undefined, "animation");
    assert.equal(dramaTag({}), undefined);
  },
);
