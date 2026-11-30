import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";
import { posterSource } from "@/lib/posters";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

test("each type looks in a source that has its covers, or none", () => {
  assert.equal(posterSource("series"), "TMDB");
  assert.equal(posterSource("anime"), "TMDB");
  assert.equal(posterSource("novel"), "Open Library");
  assert.equal(posterSource("custom:read:page:Zine"), "Open Library");
  for (const type of ["manga", "manhwa", "manhua"] as const) {
    assert.equal(posterSource(type), "Open Library and TMDB");
  }
  assert.equal(posterSource("custom:listen:track:Podcast"), null);
});

describe("saving a poster", { skip: !local && "no local database" }, () => {
  test("only its owner can, and only with a JPEG or a source's address", async () => {
    const { db } = await import("@/server/db");
    const { choosePoster, uploadPoster } =
      await import("@/server/library/posters");
    const run = Date.now().toString(36);
    const [owner, other] = [`po-${run}`, `px-${run}`];
    const itemId = `item-${run}`;
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
    try {
      for (const id of [owner, other]) {
        await db.user.create({
          data: { id, email: `${id}@test.invalid`, name: id },
        });
      }
      await db.libraryItem.create({
        data: { id: itemId, userId: owner, type: "NOVEL", title: "Book" },
      });
      const stored = () => db.itemPoster.count({ where: { itemId } });

      await assert.rejects(uploadPoster(other, itemId, jpeg), "not theirs");
      await assert.rejects(
        uploadPoster(owner, itemId, new Uint8Array([1, 2, 3, 4])),
        "not a JPEG",
      );
      assert.equal(await stored(), 0);

      const own = await uploadPoster(owner, itemId, jpeg);
      assert.match(own, /^\/api\/posters\/item-/);
      assert.equal(await stored(), 1);

      await assert.rejects(
        choosePoster(owner, itemId, "https://evil.test/a.jpg"),
      );
      await assert.rejects(choosePoster(other, itemId, null));
      const cover = "https://covers.openlibrary.org/b/id/1-L.jpg";
      assert.equal(await choosePoster(owner, itemId, cover), cover);
      assert.equal(await stored(), 0, "the upload is removed");
      assert.equal(await choosePoster(owner, itemId, null), null);
    } finally {
      await db.user.deleteMany({ where: { id: { in: [owner, other] } } });
      await db.$disconnect();
    }
  });
});
