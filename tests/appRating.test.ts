// Rating Continuum, against the local database. Skipped when none is configured.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe("rating Continuum", { skip: !local && "no local database" }, () => {
  let db: typeof import("@/server/db").db;
  let rating: typeof import("@/server/appRating");
  let admin: typeof import("@/server/admin/ratings");
  const run = Date.now().toString(36);
  const one = `rate-one-${run}`;
  const two = `rate-two-${run}`;

  before(async () => {
    ({ db } = await import("@/server/db"));
    rating = await import("@/server/appRating");
    admin = await import("@/server/admin/ratings");
    for (const id of [one, two]) {
      await db.user.create({
        data: { id, email: `${id}@test.local`, name: id },
      });
    }
  });

  after(async () => {
    await db.user.deleteMany({ where: { id: { in: [one, two] } } });
    await db.$disconnect();
  });

  test("stars are whole, 1 to 5; anything else is refused", async () => {
    for (const bad of [0, 6, 2.5, "3", null, undefined]) {
      await assert.rejects(
        rating.saveAppRating(one, bad, ""),
        rating.RatingRefused,
        String(bad),
      );
    }
    assert.equal(await rating.readAppRating(one), null);
  });

  test("the message is optional, trimmed, and at most 1000 letters", async () => {
    await rating.saveAppRating(one, 4, "  Works well.  ");
    assert.deepEqual(await rating.readAppRating(one), {
      stars: 4,
      message: "Works well.",
    });
    await rating.saveAppRating(one, 5, undefined);
    assert.deepEqual(await rating.readAppRating(one), {
      stars: 5,
      message: "",
    });
    await assert.rejects(
      rating.saveAppRating(one, 5, "a".repeat(1001)),
      rating.RatingRefused,
    );
    await assert.rejects(
      rating.saveAppRating(one, 5, 12),
      rating.RatingRefused,
    );
  });

  test("a person has one rating: saving again changes it", async () => {
    await rating.saveAppRating(one, 3, "Fine");
    await rating.saveAppRating(one, 2, "Slower now");
    assert.equal(await db.appRating.count({ where: { userId: one } }), 1);
    assert.equal((await rating.readAppRating(one))?.stars, 2);
    // Nobody else's changes.
    assert.equal(await rating.readAppRating(two), null);
  });

  test("the admin sees the average, the spread and each message", async () => {
    await rating.saveAppRating(two, 5, "Love it");
    const mine = (await admin.adminRatings(1)).items.filter((r) =>
      [one, two].some((id) => r.email.startsWith(id)),
    );
    assert.deepEqual(mine.map((r) => r.stars).sort(), [2, 5]);
    const summary = await admin.ratingSummary();
    assert.equal(
      summary.count,
      summary.perStar.reduce((a, b) => a + b, 0),
    );
    assert.ok(summary.average && summary.average >= 1 && summary.average <= 5);
  });

  test("removing a rating, or the account, takes it away", async () => {
    await rating.removeAppRating(one);
    assert.equal(await rating.readAppRating(one), null);
    await db.user.delete({ where: { id: two } });
    assert.equal(await db.appRating.count({ where: { userId: two } }), 0);
  });
});
