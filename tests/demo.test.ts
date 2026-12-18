import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, test } from "node:test";
import { DEMO_DOMAIN, isDemoEmail } from "@/lib/demo";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

test("only the server's own addresses count as demos", () => {
  assert.ok(isDemoEmail(`abc@${DEMO_DOMAIN.toUpperCase()}`));
  assert.ok(!isDemoEmail(`abc@x${DEMO_DOMAIN}`));
  assert.ok(!isDemoEmail("abc@example.com"));
});

describe("demo accounts", { skip: !local && "no local database" }, () => {
  test("are counted by the day", async () => {
    const { db } = await import("@/server/db");
    const { countDemo } = await import("@/server/demo");
    // A day long before the app, so real counts are left alone.
    const day = new Date("2000-01-01T00:00:00Z");
    try {
      await db.demoCount.deleteMany({ where: { day } });
      await countDemo(day.getTime() + 1000);
      await countDemo(day.getTime() + 80_000_000);
      const row = await db.demoCount.findUnique({ where: { day } });
      assert.equal(row?.count, 2);
    } finally {
      await db.demoCount.deleteMany({ where: { day } });
    }
  });

  test("can't be signed up for, expire, and the daily job is guarded", async () => {
    const { auth } = await import("@/server/auth");
    const { db } = await import("@/server/db");
    const { allowDemo, removeExpiredDemos } = await import("@/server/demo");
    const { GET } = await import("@/app/api/cron/daily/route");
    const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
    const run = Date.now().toString(36);
    const old = `old-${run}@${DEMO_DOMAIN}`;
    const fresh = `new-${run}@${DEMO_DOMAIN}`;
    try {
      const response = await auth.handler(
        new Request(`${origin}/api/auth/sign-up/email`, {
          method: "POST",
          headers: { "content-type": "application/json", origin },
          body: JSON.stringify({
            email: `me-${run}@${DEMO_DOMAIN}`,
            password: "Temp-pass-12345",
            name: "Temp Test",
          }),
        }),
      );
      assert.equal(response.status, 400);

      const day = 86_400_000;
      for (const [email, age] of [
        [old, 2 * day],
        [fresh, 0],
      ] as const) {
        await db.user.create({
          data: {
            id: email,
            email,
            name: "Demo visitor",
            createdAt: new Date(Date.now() - age),
          },
        });
      }
      await removeExpiredDemos();
      assert.equal(await db.user.count({ where: { email: old } }), 0);
      assert.equal(await db.user.count({ where: { email: fresh } }), 1);

      for (let i = 0; i < 5; i++) assert.ok(allowDemo("203.0.113.50"));
      assert.ok(!allowDemo("203.0.113.50"));

      // No secret set, or the wrong one: refused before anything is touched.
      const call = (authorization?: string) =>
        GET(
          new Request(`${origin}/api/cron/daily`, {
            headers: authorization ? { authorization } : {},
          }),
        );
      const saved = process.env.CRON_SECRET;
      delete process.env.CRON_SECRET;
      assert.equal((await call("Bearer undefined")).status, 401);
      process.env.CRON_SECRET = "right";
      assert.equal((await call()).status, 401);
      assert.equal((await call("Bearer wrong")).status, 401);
      process.env.CRON_SECRET = saved;
    } finally {
      await db.user.deleteMany({
        where: { email: { endsWith: `${run}@${DEMO_DOMAIN}` } },
      });
      await db.$disconnect();
    }
  });
});
