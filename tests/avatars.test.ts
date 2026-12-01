// Against the local database. Skipped when none is configured.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe("profile pictures", { skip: !local && "no local database" }, () => {
  test("only a preset or your own small JPEG is accepted", async () => {
    const { db } = await import("@/server/db");
    const { choosePreset, uploadAvatar } = await import("@/server/avatars");
    const id = `av-${Date.now().toString(36)}`;
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
    const image = async () =>
      (await db.user.findUnique({ where: { id } }))!.image;
    const stored = () => db.userAvatar.count({ where: { userId: id } });
    try {
      await db.user.create({
        data: { id, email: `${id}@test.invalid`, name: id },
      });
      await assert.rejects(choosePreset(id, "https://evil.test/a.png"));
      await assert.rejects(uploadAvatar(id, new Uint8Array([1, 2, 3, 4])));
      const big = new Uint8Array(100_001);
      big.set(jpeg);
      await assert.rejects(uploadAvatar(id, big));
      assert.equal(await image(), null);

      await uploadAvatar(id, jpeg);
      assert.match((await image())!, /^\/api\/avatar\?v=/);
      assert.equal(await stored(), 1);

      await choosePreset(id, "cat");
      assert.equal(await image(), "/avatars/cat.svg");
      assert.equal(await stored(), 0, "the upload is removed");
      await choosePreset(id, null);
      assert.equal(await image(), null);

      const { renameUser } = await import("@/server/account");
      await renameUser(id, "  New Name  ");
      await assert.rejects(renameUser(id, "   "));
      await assert.rejects(renameUser(id, "x".repeat(121)));
      const user = await db.user.findUnique({ where: { id } });
      assert.equal(user!.name, "New Name");
    } finally {
      await db.user.deleteMany({ where: { id } });
      await db.$disconnect();
    }
  });
});
