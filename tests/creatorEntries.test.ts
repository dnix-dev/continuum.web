// What a follower is told when the creator types in new chapters or episodes.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import type { LibraryOp } from "@/lib/libraryOps";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe(
  "creator's new entries",
  { skip: !local && "no local database" },
  () => {
    let db: typeof import("@/server/db").db;
    let applyOp: typeof import("@/server/library/apply").applyOp;
    let parse: typeof import("@/server/library/validate").parseOp;
    let importGroup: typeof import("@/server/sharing/importGroup").importSharedGroup;
    let updates: typeof import("@/server/sharing/updates");
    const run = Date.now().toString(36);
    const users: string[] = [];
    const external = `tv:7${String(Date.now()).slice(-8)}`;
    const save = (userId: string, op: LibraryOp) => applyOp(userId, parse(op));
    let alice = "";
    let bob = "";
    let groupId = "";
    let copyId = "";
    const item = `anime-${run}`;

    const newUser = async (name: string) => {
      const user = await db.user.create({
        data: {
          id: `test-${name}-${run}`,
          email: `${name}-${run}@test.local`,
          name,
        },
      });
      users.push(user.id);
      return user.id;
    };

    before(async () => {
      ({ db } = await import("@/server/db"));
      ({ applyOp } = await import("@/server/library/apply"));
      ({ parseOp: parse } = await import("@/server/library/validate"));
      ({ importSharedGroup: importGroup } =
        await import("@/server/sharing/importGroup"));
      updates = await import("@/server/sharing/updates");
      const { storeCatalog } = await import("@/server/search/catalog");
      await storeCatalog({
        source: "TMDB",
        externalId: external,
        type: "anime",
        title: `Entries Anime ${run}`,
        entries: [1, 2, 3].map((n) => ({
          externalId: `e${n}`,
          title: `Episode ${n}`,
          season: 1,
          number: n,
        })),
      });
      alice = await newUser("alice");
      bob = await newUser("bob");
      await save(alice, {
        type: "addFromSearch",
        itemId: item,
        resultId: `tmdb:${external}`,
      });
      groupId = `g-${run}`;
      await save(alice, {
        type: "createGroup",
        groupId,
        name: "Anime group",
        itemIds: [item],
      });
      await save(alice, {
        type: "shareGroup",
        groupId,
        kind: "recommendations",
      });
      const token = (
        await db.group.findUniqueOrThrow({ where: { id: groupId } })
      ).shareToken!;
      const result = await importGroup(bob, token);
      assert.ok(result.ok);
      copyId = result.groupId;
    });

    after(async () => {
      await db.user.deleteMany({ where: { id: { in: users } } });
      await db.catalogTitle.deleteMany({ where: { externalId: external } });
      await db.$disconnect();
    });

    test("an episode the creator types in reaches the follower", async () => {
      assert.equal((await updates.changeNotice(bob, copyId)).kind, "none");
      const before_ = await updates.sourceProbe(bob, copyId);
      await save(alice, {
        type: "addEntry",
        itemId: item,
        entryId: `new-${run}`,
        season: 1,
        number: 4,
        title: "Episode 4",
      });
      const found = await updates.sourceUpdates(bob, copyId);
      assert.ok(found.ok);
      assert.equal(found.entries.length, 1, "the check lists the new episode");
      assert.notEqual(
        await updates.sourceProbe(bob, copyId),
        before_,
        "the quiet look sees it too",
      );
      const notice = await updates.changeNotice(bob, copyId);
      assert.equal(notice.kind, "updates");
    });

    test("taking an episode out moves the quiet look too", async () => {
      const before_ = await updates.sourceProbe(bob, copyId);
      await save(alice, {
        type: "removeEntry",
        itemId: item,
        entryId: `new-${run}`,
      });
      assert.notEqual(await updates.sourceProbe(bob, copyId), before_);
    });

    test("an episode the creator took out is told, and the follower chooses", async () => {
      const add = async (n: number) =>
        save(alice, {
          type: "addEntry",
          itemId: item,
          entryId: `again-${n}-${run}`,
          season: 1,
          number: n,
          title: `Episode ${n}`,
        });
      await add(5);
      await add(6);
      assert.ok((await updates.addSourceTitles(bob, copyId)).ok);
      const mineRows = () =>
        db.userEntry.findMany({
          where: { item: { userId: bob }, fromCreator: true },
        });
      assert.equal((await mineRows()).length, 2, "copied entries are marked");
      // Nothing was removed yet.
      let found = await updates.sourceUpdates(bob, copyId);
      assert.ok(found.ok);
      assert.equal(found.removedEntries.length, 0);

      await save(alice, {
        type: "removeEntry",
        itemId: item,
        entryId: `again-5-${run}`,
      });
      found = await updates.sourceUpdates(bob, copyId);
      assert.ok(found.ok);
      assert.equal(found.removedEntries.length, 1);
      assert.equal(found.removedEntries[0].count, 1);
      assert.match(found.removedEntries[0].label, /5/);
      assert.equal((await updates.changeNotice(bob, copyId)).kind, "updates");

      // Keeping makes it the follower's own: no longer told.
      await updates.settleRemovedEntries(bob, copyId, true);
      found = await updates.sourceUpdates(bob, copyId);
      assert.ok(found.ok);
      assert.equal(found.removedEntries.length, 0);
      assert.equal((await mineRows()).length, 1);

      // Removing deletes the copy.
      await save(alice, {
        type: "removeEntry",
        itemId: item,
        entryId: `again-6-${run}`,
      });
      await updates.settleRemovedEntries(bob, copyId, false);
      assert.equal((await mineRows()).length, 0);
      const numbers = (
        await db.userEntry.findMany({
          where: { item: { userId: bob }, catalogEntryId: null },
          select: { number: true },
        })
      ).map((row) => Number(row.number));
      assert.deepEqual(numbers.sort(), [5]);
    });
  },
);
