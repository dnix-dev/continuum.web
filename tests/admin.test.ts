// Banning and blocking against the local database. Skipped when none is set.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe(
  "banning and blocking",
  { skip: !local && "no local database" },
  () => {
    let db: typeof import("@/server/db").db;
    let auth: typeof import("@/server/auth").auth;
    let admin: typeof import("@/server/admin/users");
    const run = Date.now().toString(36);
    const email = `ban-${run}@test.local`;
    const blocked = `blocked-${run}@test.local`;
    const password = "long-enough-password";
    const signUp = (address: string) =>
      auth.api.signUpEmail({
        body: { name: "Test Ban", email: address, password },
      });
    const signIn = () => auth.api.signInEmail({ body: { email, password } });
    const user = () => db.user.findUniqueOrThrow({ where: { email } });

    before(async () => {
      ({ db } = await import("@/server/db"));
      ({ auth } = await import("@/server/auth"));
      admin = await import("@/server/admin/users");
      await signUp(email);
    });

    after(async () => {
      await db.user.deleteMany({ where: { email: { in: [email, blocked] } } });
      await db.blockedEmail.deleteMany({ where: { email: blocked } });
      await db.$disconnect();
    });

    test("a ban ends sessions and links, and refuses signing in", async () => {
      const { id } = await user();
      await db.group.create({
        data: { userId: id, name: "Shared", shareToken: `token-${run}` },
      });
      assert.equal(await admin.banUser(id), true);
      assert.equal(await db.session.count({ where: { userId: id } }), 0);
      assert.equal(
        await db.group.count({ where: { shareToken: `token-${run}` } }),
        0,
      );
      await assert.rejects(signIn(), (error: { body?: { code?: string } }) => {
        return error.body?.code === "ACCOUNT_BANNED";
      });
      await admin.unbanUser(id);
      await signIn();
    });

    test("an admin can't be banned", async () => {
      const { id } = await user();
      await db.user.update({ where: { id }, data: { isAdmin: true } });
      assert.equal(await admin.banUser(id), false);
      assert.equal((await user()).banned, false);
    });

    test("a blocked email can't sign up", async () => {
      assert.equal(await admin.blockEmail(email), "account");
      assert.equal(await admin.blockEmail("nonsense"), "invalid");
      assert.equal(await admin.blockEmail(blocked.toUpperCase()), "added");
      await assert.rejects(signUp(blocked));
      assert.equal(await db.user.count({ where: { email: blocked } }), 0);
      await admin.unblockEmail(blocked);
      await signUp(blocked);
    });
  },
);
