// Tours kept on the account, and switched off by an admin. Skipped when no
// local database is set.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { TOURS, isTourId, legacyKey } from "@/lib/tours";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe("tour ids", () => {
  test("only known ids pass, and old device flags keep their names", () => {
    assert.equal(isTourId("welcome"), true);
    assert.equal(isTourId("nope"), false);
    assert.equal(isTourId(7), false);
    assert.equal(legacyKey("welcome"), "continuum-tour-done");
    assert.equal(legacyKey("library"), "continuum-tour-library-done");
    assert.equal(new Set(TOURS.map((tour) => tour.id)).size, TOURS.length);
  });
});

describe(
  "tours on the account",
  { skip: !local && "no local database" },
  () => {
    let db: typeof import("@/server/db").db;
    let tours: typeof import("@/server/tours");
    const run = Date.now().toString(36);
    const ids = [`tour-a-${run}@test.local`, `tour-b-${run}@test.local`];
    let a = "";
    let b = "";

    before(async () => {
      ({ db } = await import("@/server/db"));
      tours = await import("@/server/tours");
      const make = (email: string) =>
        db.user.create({ data: { name: "Tour", email } });
      a = (await make(ids[0])).id;
      b = (await make(ids[1])).id;
      await db.disabledTour.deleteMany();
    });

    after(async () => {
      await db.user.deleteMany({ where: { email: { in: ids } } });
      await db.disabledTour.deleteMany();
      await db.$disconnect();
    });

    test("finishing is saved once per account, and ignores unknown ids", async () => {
      await tours.markToursDone(a, ["home", "home", "bogus", 4]);
      await tours.markToursDone(a, ["library"]);
      assert.deepEqual((await tours.loadTours(a)).done.sort(), [
        "home",
        "library",
      ]);
      // Another account is untouched.
      assert.deepEqual((await tours.loadTours(b)).done, []);
    });

    test("anything but a list is ignored", async () => {
      await tours.markToursDone(b, "home");
      await tours.markToursDone(b, null);
      assert.deepEqual((await tours.loadTours(b)).done, []);
    });

    test("starting over clears only that account", async () => {
      await tours.markToursDone(b, ["add"]);
      await tours.resetTours(a);
      assert.deepEqual((await tours.loadTours(a)).done, []);
      assert.deepEqual((await tours.loadTours(b)).done, ["add"]);
    });

    test("switching a tour off applies to everyone, and back on", async () => {
      assert.equal(await tours.setTourEnabled("welcome", false), true);
      assert.equal(await tours.setTourEnabled("welcome", false), true);
      assert.deepEqual((await tours.loadTours(a)).off, ["welcome"]);
      assert.deepEqual((await tours.loadTours(b)).off, ["welcome"]);
      assert.equal(await tours.setTourEnabled("welcome", true), true);
      assert.deepEqual((await tours.loadTours(a)).off, []);
    });

    test("an unknown tour or value can't be switched", async () => {
      assert.equal(await tours.setTourEnabled("bogus", false), false);
      assert.equal(await tours.setTourEnabled("home", "no"), false);
      assert.deepEqual((await tours.loadTours(a)).off, []);
    });
  },
);
