import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
(process.env as Record<string, string>).NODE_ENV = "development";
delete process.env.RESEND_API_KEY;

describe("forgot password", { skip: !local && "no local database" }, () => {
  test("a link sets a new password once, and signs out the old sessions", async () => {
    const { auth } = await import("@/server/auth");
    const { db } = await import("@/server/db");
    const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
    const run = Date.now().toString(36);
    const email = `reset-${run}@example.com`;
    const oldPassword = "Temp-pass-12345";
    const newPassword = "Brand-new-pass-678";
    const post = (path: string, body: object) =>
      auth.handler(
        new Request(`${origin}/api/auth/${path}`, {
          method: "POST",
          headers: { "content-type": "application/json", origin },
          body: JSON.stringify(body),
        }),
      );
    const printed: string[] = [];
    const info = console.info;
    console.info = (text: string) => void printed.push(String(text));
    const linkOf = () =>
      printed
        .join("\n")
        .match(/https?:\/\/\S+reset-password\/\S+/g)
        ?.at(-1);
    const wait = async () => {
      for (let i = 0; i < 40 && !linkOf(); i++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    };
    try {
      await post("sign-up/email", {
        email,
        password: oldPassword,
        name: "Reset",
      });
      await db.user.update({ where: { email }, data: { emailVerified: true } });
      // The sign-up's own email counts toward the address's one a minute.
      await db.confirmationSend.deleteMany({ where: { email } });
      const signedIn = await post("sign-in/email", {
        email,
        password: oldPassword,
      });
      assert.equal(signedIn.status, 200);

      // Asking says the same for an address that has no account.
      const stranger = await post("request-password-reset", {
        email: `nobody-${run}@example.com`,
        redirectTo: "/reset-password",
      });
      const asked = await post("request-password-reset", {
        email,
        redirectTo: "/reset-password",
      });
      assert.equal(stranger.status, 200);
      assert.equal(asked.status, 200);
      assert.deepEqual(await stranger.json(), await asked.json());
      await wait();
      const link = linkOf();
      assert.ok(link, "a link was made for the real address");
      assert.equal(
        printed.filter((text) => text.includes("nobody-")).length,
        0,
        "nothing was made for the stranger",
      );

      // Opening the link passes the token on to the page.
      const opened = await auth.handler(
        new Request(link, { headers: { origin } }),
      );
      assert.equal(opened.status, 302);
      const where = new URL(opened.headers.get("location") ?? "", origin);
      assert.equal(where.pathname, "/reset-password");
      const token = where.searchParams.get("token");
      assert.ok(token);

      // Too short is refused; a good one works.
      assert.equal(
        (await post("reset-password", { token, newPassword: "short" })).status,
        400,
      );
      assert.equal(
        (await post("reset-password", { token, newPassword })).status,
        200,
      );
      assert.equal(
        (await post("sign-in/email", { email, password: oldPassword })).status,
        401,
      );
      assert.equal(
        (await post("sign-in/email", { email, password: newPassword })).status,
        200,
      );
      // The first sign-in's session was ended.
      const user = await db.user.findUniqueOrThrow({ where: { email } });
      assert.equal(await db.session.count({ where: { userId: user.id } }), 1);

      // The link works once.
      const again = await post("reset-password", {
        token,
        newPassword: "Another-pass-9999",
      });
      assert.equal(again.status, 400);
    } finally {
      console.info = info;
      await db.user.deleteMany({ where: { email } });
      await db.confirmationSend.deleteMany({ where: { email } });
    }
  });

  test("an account with no password is told so, with no link", async () => {
    const { auth } = await import("@/server/auth");
    const { db } = await import("@/server/db");
    const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
    const email = `google-${Date.now().toString(36)}@example.com`;
    const user = await db.user.create({
      data: { email, name: "Google Only", emailVerified: true },
    });
    await db.account.create({
      data: {
        id: `acct-${user.id}`,
        userId: user.id,
        accountId: `g-${user.id}`,
        providerId: "google",
      },
    });
    const printed: string[] = [];
    const info = console.info;
    console.info = (text: string) => void printed.push(String(text));
    try {
      const response = await auth.handler(
        new Request(`${origin}/api/auth/request-password-reset`, {
          method: "POST",
          headers: { "content-type": "application/json", origin },
          body: JSON.stringify({ email, redirectTo: "/reset-password" }),
        }),
      );
      assert.equal(response.status, 200);
      for (let i = 0; i < 40 && !printed.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      const said = printed.join("\n");
      assert.match(said, /has no password/);
      assert.doesNotMatch(said, /reset-password\//);
    } finally {
      console.info = info;
      await db.user.deleteMany({ where: { email } });
      await db.confirmationSend.deleteMany({ where: { email } });
    }
  });
});
