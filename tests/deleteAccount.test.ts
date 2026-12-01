import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe("deleting an account", { skip: !local && "no local database" }, () => {
  test("needs the password, and removes only that user's things", async () => {
    const { auth } = await import("@/server/auth");
    const { db } = await import("@/server/db");
    const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
    const run = Date.now().toString(36);
    const emails = [`da-${run}@test.invalid`, `db-${run}@test.invalid`];

    const post = (path: string, body: object, cookie = "") =>
      auth.handler(
        new Request(`${origin}/api/auth${path}`, {
          method: "POST",
          headers: { "content-type": "application/json", origin, cookie },
          body: JSON.stringify(body),
        }),
      );

    try {
      const users = [];
      for (const [index, email] of emails.entries()) {
        const response = await post("/sign-up/email", {
          email,
          password: "Temp-pass-12345",
          name: "Temp Test",
        });
        assert.equal(response.status, 200);
        const cookie = response.headers
          .getSetCookie()
          .map((one) => one.split(";")[0])
          .join("; ");
        const { id } = await db.user.findUniqueOrThrow({ where: { email } });
        // Everything a library can hold, including a group and own type.
        const group = await db.group.create({
          data: { userId: id, name: "Set" },
        });
        const type = await db.customType.create({
          data: {
            userId: id,
            name: "Podcast",
            action: "LISTEN",
            unit: "part",
          },
        });
        await db.libraryItem.create({
          data: {
            id: `item-${run}-${index}`,
            userId: id,
            type: "CUSTOM",
            title: "Show",
            customTypeId: type.id,
            groupId: group.id,
            entries: { create: { watched: true, sortKey: 1 } },
            poster: { create: { data: new Uint8Array([1]) } },
          },
        });
        await db.userAvatar.create({
          data: { userId: id, data: new Uint8Array([1]) },
        });
        users.push({ id, cookie });
      }
      const [leaving, staying] = users;

      const owned = async (userId: string, item: string) => [
        await db.user.count({ where: { id: userId } }),
        await db.session.count({ where: { userId } }),
        await db.account.count({ where: { userId } }),
        await db.libraryItem.count({ where: { userId } }),
        await db.userEntry.count({ where: { itemId: item } }),
        await db.itemPoster.count({ where: { itemId: item } }),
        await db.group.count({ where: { userId } }),
        await db.customType.count({ where: { userId } }),
        await db.userAvatar.count({ where: { userId } }),
      ];
      const everything = [1, 1, 1, 1, 1, 1, 1, 1, 1];

      // Signed in a moment ago, which alone must not be enough.
      for (const body of [{}, { password: "" }, { password: "wrong-pass" }]) {
        const refused = await post("/delete-user", body, leaving.cookie);
        assert.equal(refused.status, 400, JSON.stringify(body));
      }
      assert.equal((await post("/delete-user", {})).status, 401);
      assert.deepEqual(await owned(leaving.id, `item-${run}-0`), everything);

      const done = await post(
        "/delete-user",
        { password: "Temp-pass-12345" },
        leaving.cookie,
      );
      assert.equal(done.status, 200);
      assert.deepEqual(
        await owned(leaving.id, `item-${run}-0`),
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
      );
      assert.deepEqual(await owned(staying.id, `item-${run}-1`), everything);
    } finally {
      await db.user.deleteMany({ where: { email: { in: emails } } });
      await db.$disconnect();
    }
  });
});
