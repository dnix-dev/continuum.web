// Hearts on shared groups against the local database. Skipped when none is set.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { isGroupSort } from "@/lib/groupSort";
import { heartsShown } from "@/lib/hearts";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

test("a count is said aloud only from three up", () => {
  assert.equal(heartsShown(0), undefined);
  assert.equal(heartsShown(2), undefined);
  assert.equal(heartsShown(3), 3);
  assert.equal(heartsShown(40), 40);
});

test("copying, hearting and syncing have limits per account", async () => {
  const { allow, LIMITS } = await import("@/server/rateLimit");
  const user = `limit-${Date.now()}`;
  for (const kind of ["import", "heart", "sync", "titlecheck"] as const) {
    const now = Date.now();
    for (let n = 0; n < LIMITS[kind]; n += 1) {
      assert.equal(allow(user, kind, null, now), true);
    }
    assert.equal(allow(user, kind, null, now), false, `${kind} stops`);
    assert.equal(allow(user, kind, null, now + 61_000), true, "then resumes");
  }
});

test("only the known sorts are accepted", () => {
  for (const sort of ["imports", "hearts", "newest", "name"]) {
    assert.equal(isGroupSort(sort), true);
  }
  assert.equal(isGroupSort("random"), false);
  assert.equal(isGroupSort(undefined), false);
});

describe("hearts", { skip: !local && "no local database" }, () => {
  let db: typeof import("@/server/db").db;
  let hearts: typeof import("@/server/sharing/hearts");
  let shared: typeof import("@/server/sharing/shared");
  const run = Date.now().toString(36);
  const token = `heart-${run}`;
  const emails = ["owner", "fan", "other"].map((n) => `${n}-${run}@test.local`);
  const ids: string[] = [];
  let groupId = "";

  before(async () => {
    ({ db } = await import("@/server/db"));
    hearts = await import("@/server/sharing/hearts");
    shared = await import("@/server/sharing/shared");
    for (const email of emails) {
      const user = await db.user.create({
        data: { email, name: "Heart Test" },
      });
      ids.push(user.id);
    }
    const group = await db.group.create({
      data: { userId: ids[0], name: "Hearted", shareToken: token },
    });
    groupId = group.id;
  });

  after(async () => {
    await db.user.deleteMany({ where: { email: { in: emails } } });
    await db.$disconnect();
  });

  test("one heart each, taken back any time", async () => {
    assert.deepEqual(await hearts.setHeart(ids[1], token, true), {
      ok: true,
      hearts: 1,
      hearted: true,
    });
    // Twice is still once.
    assert.deepEqual(await hearts.setHeart(ids[1], token, true), {
      ok: true,
      hearts: 1,
      hearted: true,
    });
    assert.equal((await hearts.setHeart(ids[2], token, true)).ok, true);
    assert.deepEqual(await hearts.setHeart(ids[1], token, false), {
      ok: true,
      hearts: 1,
      hearted: false,
    });
  });

  test("the creator can't heart their own group", async () => {
    assert.deepEqual(await hearts.setHeart(ids[0], token, true), { ok: false });
  });

  test("an unknown or stopped link takes no heart", async () => {
    assert.deepEqual(await hearts.setHeart(ids[1], "nope-" + run, true), {
      ok: false,
    });
  });

  test("a group a moderator hid takes no heart", async () => {
    await db.group.update({
      where: { id: groupId },
      data: { hiddenByModerator: true },
    });
    assert.deepEqual(await hearts.setHeart(ids[1], token, true), { ok: false });
    await db.group.update({
      where: { id: groupId },
      data: { hiddenByModerator: false },
    });
  });

  test("the shared page says how many, and whether you did", async () => {
    await hearts.setHeart(ids[1], token, true);
    const fan = await shared.loadSharedGroup(token, ids[1]);
    assert.equal(fan?.hearts, 2);
    assert.equal(fan?.hearted, true);
    const other = await shared.loadSharedGroup(token, ids[0]);
    assert.equal(other?.hearts, 2);
    assert.equal(other?.hearted, false);
    const anon = await shared.loadSharedGroup(token);
    assert.equal(anon?.hearted, false);
  });

  test("hearts go with the group", async () => {
    await db.group.delete({ where: { id: groupId } });
    assert.equal(await db.groupHeart.count({ where: { groupId } }), 0);
  });
});
