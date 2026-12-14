import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
// The mode of a developer's machine: confirming on, and the link printed.
(process.env as Record<string, string>).NODE_ENV = "development";
delete process.env.RESEND_API_KEY;

describe("confirming an email", { skip: !local && "no local database" }, () => {
  test("is needed before signing in, and the link works once", async () => {
    const { auth } = await import("@/server/auth");
    const { db } = await import("@/server/db");
    const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
    const run = Date.now().toString(36);
    const email = `confirm-${run}@example.com`;
    const password = "Temp-pass-12345";
    const post = (path: string, body: object) =>
      auth.handler(
        new Request(`${origin}/api/auth/${path}`, {
          method: "POST",
          headers: { "content-type": "application/json", origin },
          body: JSON.stringify(body),
        }),
      );

    // The link is printed instead of sent when there is no Resend key.
    const printed: string[] = [];
    const info = console.info;
    console.info = (text: string) => void printed.push(String(text));
    const linkOf = () =>
      printed
        .join("\n")
        .match(/https?:\/\/\S+verify-email\S+/g)
        ?.at(-1);
    const wait = async () => {
      for (let i = 0; i < 20 && !linkOf(); i++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    };
    try {
      const signUp = await post("sign-up/email", {
        email,
        password,
        name: "Confirm Test",
      });
      assert.equal(signUp.status, 200);
      assert.equal(((await signUp.json()) as { token: unknown }).token, null);
      assert.equal(signUp.headers.get("set-cookie"), null, "no session yet");
      await wait();
      const first = linkOf();
      assert.ok(first, "a link was made");
      assert.equal(
        (await db.user.findUniqueOrThrow({ where: { email } })).emailVerified,
        false,
      );

      // Not before confirming, and the try sends a fresh link.
      printed.length = 0;
      const early = await post("sign-in/email", { email, password });
      assert.equal(early.status, 403);
      assert.equal(
        ((await early.json()) as { code: string }).code,
        "EMAIL_NOT_VERIFIED",
      );
      // The sign-up link went out seconds ago, so no second one is sent yet.
      await new Promise((resolve) => setTimeout(resolve, 300));
      assert.equal(linkOf(), undefined, "no second link within the minute");

      // The link signs them in and confirms the address.
      const opened = await auth.handler(
        new Request(first, { headers: { origin } }),
      );
      assert.equal(opened.status, 302);
      assert.ok(opened.headers.get("set-cookie")?.includes("session_token"));
      assert.equal(
        (await db.user.findUniqueOrThrow({ where: { email } })).emailVerified,
        true,
      );
      assert.equal(
        (await post("sign-in/email", { email, password })).status,
        200,
      );

      // A link that isn't right comes back to the landing page with a reason.
      const bad = await auth.handler(
        new Request(
          `${origin}/api/auth/verify-email?token=nope&callbackURL=/`,
          {
            headers: { origin },
          },
        ),
      );
      assert.equal(bad.status, 302);
      assert.match(bad.headers.get("location") ?? "", /^\/\?error=/);
    } finally {
      console.info = info;
      await db.user.deleteMany({ where: { email } });
      await db.confirmationSend.deleteMany({ where: { email } });
    }
  });

  test("goes out through Resend, with the typed name made safe", async () => {
    const { auth } = await import("@/server/auth");
    const { db } = await import("@/server/db");
    const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
    const email = `resend-${Date.now().toString(36)}@example.com`;
    const sent: { url: string; init: RequestInit }[] = [];
    const realFetch = globalThis.fetch;
    process.env.RESEND_API_KEY = "re_test_key";
    globalThis.fetch = (async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ) => {
      sent.push({ url: String(input), init: init ?? {} });
      return new Response("{}", { status: 200 });
    }) as typeof fetch;
    try {
      const response = await auth.handler(
        new Request(`${origin}/api/auth/sign-up/email`, {
          method: "POST",
          headers: { "content-type": "application/json", origin },
          body: JSON.stringify({
            email,
            password: "Temp-pass-12345",
            name: `<b>Sam</b> "x"`,
          }),
        }),
      );
      assert.equal(response.status, 200);
      for (let i = 0; i < 20 && !sent.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      assert.equal(sent.length, 1);
      assert.equal(sent[0].url, "https://api.resend.com/emails");
      assert.equal(
        (sent[0].init.headers as Record<string, string>).authorization,
        "Bearer re_test_key",
      );
      const body = JSON.parse(String(sent[0].init.body)) as {
        to: string[];
        html: string;
      };
      assert.deepEqual(body.to, [email]);
      assert.ok(!body.html.includes("<b>"), "the name can't add markup");
      assert.ok(body.html.includes("verify-email"));
    } finally {
      globalThis.fetch = realFetch;
      delete process.env.RESEND_API_KEY;
      await db.user.deleteMany({ where: { email } });
    }
  });
});
