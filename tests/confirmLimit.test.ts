import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe(
  "confirmation emails per address",
  { skip: !local && "no local database" },
  () => {
    test("one a minute, five an hour, whatever the letter case", async () => {
      const { confirmationWait, takeConfirmationSlot } =
        await import("@/server/confirmLimit");
      const { db } = await import("@/server/db");
      const email = `Limit-${Date.now().toString(36)}@Example.com`;
      const lower = email.toLowerCase();
      try {
        assert.equal(await confirmationWait(email), 0);
        assert.equal(await takeConfirmationSlot(email), true);
        // Straight after: the minute isn't up, in any letter case.
        assert.equal(await takeConfirmationSlot(lower), false);
        const wait = await confirmationWait(email.toUpperCase());
        assert.ok(wait > 0 && wait <= 60, `waits up to a minute, got ${wait}`);

        // A minute later it may go again, up to five an hour.
        const old = (minutes: number) =>
          new Date(Date.now() - minutes * 60_000);
        await db.confirmationSend.deleteMany({ where: { email: lower } });
        await db.confirmationSend.createMany({
          data: [50, 40, 30, 20, 10].map((m) => ({
            email: lower,
            sentAt: old(m),
          })),
        });
        const full = await confirmationWait(email);
        assert.ok(
          full > 9 * 60 && full <= 10 * 60,
          `waits for the oldest to age out, got ${full}`,
        );
        assert.equal(await takeConfirmationSlot(email), false);

        // Another address is not held up.
        assert.equal(await confirmationWait(`other-${lower}`), 0);
      } finally {
        await db.confirmationSend.deleteMany({ where: { email: lower } });
      }
    });

    test("the resend button is refused with a reason while waiting", async () => {
      (process.env as Record<string, string>).NODE_ENV = "development";
      delete process.env.RESEND_API_KEY;
      const { auth } = await import("@/server/auth");
      const { db } = await import("@/server/db");
      const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
      const email = `resend-limit-${Date.now().toString(36)}@example.com`;
      const info = console.info;
      console.info = () => {};
      try {
        await db.confirmationSend.create({ data: { email } });
        const response = await auth.handler(
          new Request(`${origin}/api/auth/send-verification-email`, {
            method: "POST",
            headers: { "content-type": "application/json", origin },
            body: JSON.stringify({ email, callbackURL: "/" }),
          }),
        );
        assert.equal(response.status, 429);
        assert.match(
          ((await response.json()) as { message: string }).message,
          /Wait \d+ seconds/,
        );
      } finally {
        console.info = info;
        await db.confirmationSend.deleteMany({ where: { email } });
      }

      test("the whole site stops at the plan's daily allowance", async () => {
        const { confirmationsBusy } = await import("@/server/confirmLimit");
        const { db } = await import("@/server/db");
        const tag = `cap-${Date.now().toString(36)}`;
        const before = await db.confirmationSend.count({
          where: { sentAt: { gt: new Date(Date.now() - 86_400_000) } },
        });
        process.env.RESEND_API_KEY = "re_test_key";
        process.env.EMAIL_DAILY_CAP = String(before + 2);
        try {
          assert.equal(await confirmationsBusy(), false);
          await db.confirmationSend.createMany({
            data: [`${tag}-a@example.com`, `${tag}-b@example.com`].map(
              (email) => ({ email }),
            ),
          });
          assert.equal(await confirmationsBusy(), true);
          // Without a key nothing is sent, so nothing is held back.
          delete process.env.RESEND_API_KEY;
          assert.equal(await confirmationsBusy(), false);
        } finally {
          delete process.env.RESEND_API_KEY;
          delete process.env.EMAIL_DAILY_CAP;
          await db.confirmationSend.deleteMany({
            where: { email: { startsWith: tag } },
          });
        }
      });
    });
  },
);
