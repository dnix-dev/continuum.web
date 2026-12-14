// Group order: any group can be put in an order and numbered. Pure rules first, then the saving,
// sharing and importing of them against the local database.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { inListOrder, reordered } from "@/lib/listOrder";
import type { LibraryOp } from "@/lib/libraryOps";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe("list order rules", () => {
  const at = (n: number) => new Date(2026, 0, n);
  test("placed titles first by place, the rest by when they were added", () => {
    const order = inListOrder([
      { itemId: "late", position: null, addedAt: at(1) },
      { itemId: "two", position: 2, addedAt: at(9) },
      { itemId: "one", position: 1, addedAt: at(9) },
      { itemId: "later", position: null, addedAt: at(2) },
    ]).map((member) => member.itemId);
    assert.deepEqual(order, ["one", "two", "late", "later"]);
  });

  test("moved titles go first as named; the others keep their order", () => {
    assert.deepEqual(reordered(["a", "b", "c", "d"], ["c", "a"]), [
      "c",
      "a",
      "b",
      "d",
    ]);
    assert.deepEqual(reordered(["a", "b"], []), ["a", "b"]);
  });

  test("a title that isn't a member, or is named twice, is refused", () => {
    assert.equal(reordered(["a", "b"], ["z"]), null);
    assert.equal(reordered(["a", "b"], ["a", "a"]), null);
  });
});

describe("group order", { skip: !local && "no local database" }, () => {
  let db: typeof import("@/server/db").db;
  let applyOp: typeof import("@/server/library/apply").applyOp;
  let load: typeof import("@/server/library/load").loadLibrary;
  let loadShared: typeof import("@/server/sharing/shared").loadSharedGroup;
  let importGroup: typeof import("@/server/sharing/importGroup").importSharedGroup;
  let parse: typeof import("@/server/library/validate").parseOp;
  const run = Date.now().toString(36);
  const users: string[] = [];
  const externals = [1, 2, 3].map(
    (n) => `tv:8${String(Date.now()).slice(-8)}${n}`,
  );
  let alice = "";
  let bob = "";
  let carol = "";
  // Alice's three titles from search, and two typed-in ones.
  const found = externals.map((_, n) => `found${n}-${run}`);
  const mine = [`mine0-${run}`, `mine1-${run}`];
  const save = (userId: string, op: LibraryOp) => applyOp(userId, parse(op));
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
  const listOf = async (userId: string, groupId: string) =>
    (await load(userId)).orders[groupId];

  before(async () => {
    ({ db } = await import("@/server/db"));
    ({ applyOp } = await import("@/server/library/apply"));
    ({ loadLibrary: load } = await import("@/server/library/load"));
    ({ loadSharedGroup: loadShared } = await import("@/server/sharing/shared"));
    ({ importSharedGroup: importGroup } =
      await import("@/server/sharing/importGroup"));
    ({ parseOp: parse } = await import("@/server/library/validate"));
    const { storeCatalog } = await import("@/server/search/catalog");
    for (const [n, externalId] of externals.entries()) {
      await storeCatalog({
        source: "TMDB",
        externalId,
        type: "series",
        title: `Order Show ${n}`,
        entries: [{ externalId: "e1", title: "Part 1", season: 1, number: 1 }],
      });
    }
    alice = await newUser("alice");
    bob = await newUser("bob");
    carol = await newUser("carol");
    for (const [n, externalId] of externals.entries()) {
      await save(alice, {
        type: "addFromSearch",
        itemId: found[n],
        resultId: `tmdb:${externalId}`,
      });
    }
    for (const itemId of mine) {
      await save(alice, {
        type: "addCustom",
        itemId,
        input: { title: itemId, type: "series", count: 2, done: 0 },
      });
    }
  });

  after(async () => {
    await db.user.deleteMany({ where: { id: { in: users } } });
    await db.catalogTitle.deleteMany({
      where: { externalId: { in: externals } },
    });
    await db.$disconnect();
  });

  test("a new group has no order of its own until it is reordered", async () => {
    const groupId = `g1-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Plain",
      itemIds: [mine[1], mine[0]],
    });
    assert.equal(await listOf(alice, groupId), undefined);
    await save(alice, {
      type: "reorderGroup",
      groupId,
      itemIds: [mine[0], mine[1]],
    });
    assert.deepEqual(await listOf(alice, groupId), {
      ranked: false,
      order: [mine[0], mine[1]],
    });
    await save(alice, { type: "removeFromGroup", groupId, itemIds: mine });
  });

  test("once ordered, added titles join at the end; ones there stay put", async () => {
    const groupId = `g2-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Add",
      itemIds: [found[0]],
    });
    await save(alice, {
      type: "reorderGroup",
      groupId,
      itemIds: [found[0]],
    });
    await save(alice, {
      type: "addToGroup",
      groupId,
      itemIds: [mine[0], found[0]],
    });
    assert.deepEqual((await listOf(alice, groupId)).order, [found[0], mine[0]]);
    await save(alice, {
      type: "removeFromGroup",
      groupId,
      itemIds: [found[0], mine[0]],
    });
  });

  test("reordering moves the named titles to the front", async () => {
    const groupId = `g3-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Move",
      itemIds: [found[0], found[1], found[2]],
    });
    await save(alice, {
      type: "reorderGroup",
      groupId,
      itemIds: [found[2], found[0]],
    });
    assert.deepEqual((await listOf(alice, groupId)).order, [
      found[2],
      found[0],
      found[1],
    ]);
    // Taking one out leaves the rest in order.
    await save(alice, {
      type: "removeFromGroup",
      groupId,
      itemIds: [found[0]],
    });
    assert.deepEqual((await listOf(alice, groupId)).order, [
      found[2],
      found[1],
    ]);
  });

  test("reordering refuses strangers and non-members", async () => {
    const groupId = `g3-${run}`;
    await assert.rejects(
      save(bob, { type: "reorderGroup", groupId, itemIds: [found[2]] }),
    );
    await assert.rejects(
      save(bob, { type: "setGroupRanked", groupId, ranked: true }),
    );
    await assert.rejects(
      save(alice, { type: "reorderGroup", groupId, itemIds: [mine[0]] }),
    );
    await assert.rejects(
      save(alice, {
        type: "reorderGroup",
        groupId,
        itemIds: [found[2], found[2]],
      }),
    );
  });

  test("the data sent is checked", () => {
    assert.throws(() =>
      parse({ type: "reorderGroup", groupId: "g", itemIds: "x" }),
    );
    assert.throws(() =>
      parse({ type: "setGroupRanked", groupId: "g", ranked: "yes" }),
    );
    assert.throws(() => parse({ type: "setGroupRanked", groupId: "g" }));
  });

  test("a group cannot be made with no titles", () => {
    assert.throws(() =>
      parse({ type: "createGroup", groupId: "g", name: "Empty", itemIds: [] }),
    );
  });

  test("rank numbers can be switched on and off", async () => {
    const groupId = `g3-${run}`;
    await save(alice, { type: "setGroupRanked", groupId, ranked: true });
    assert.equal((await listOf(alice, groupId)).ranked, true);
    await save(alice, { type: "setGroupRanked", groupId, ranked: false });
    assert.equal((await listOf(alice, groupId)).ranked, false);
  });

  test("numbering alone is remembered, with no order of its own", async () => {
    const groupId = `g4-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Numbered",
      itemIds: [mine[0], mine[1]],
    });
    await save(alice, { type: "setGroupRanked", groupId, ranked: true });
    assert.deepEqual(await listOf(alice, groupId), { ranked: true, order: [] });
    await save(alice, { type: "setGroupRanked", groupId, ranked: false });
    assert.equal(await listOf(alice, groupId), undefined);
    await save(alice, { type: "removeFromGroup", groupId, itemIds: mine });
  });

  test("a shared group shows, and imports, in its order", async () => {
    const groupId = `g5-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Shared picks",
      itemIds: [found[0], found[1], found[2]],
    });
    await save(alice, {
      type: "reorderGroup",
      groupId,
      itemIds: [found[1], found[2], found[0]],
    });
    await save(alice, { type: "setGroupRanked", groupId, ranked: true });
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken!;
    const shared = await loadShared(token, bob);
    assert.equal(shared?.ranked, true);
    assert.deepEqual(
      shared?.titles.map((title) => title.title),
      ["Order Show 1", "Order Show 2", "Order Show 0"],
    );

    const result = await importGroup(carol, token);
    assert.ok(result.ok);
    const copy = (await load(carol)).orders[result.groupId];
    assert.equal(copy.ranked, true);
    const names = (await load(carol)).items;
    assert.deepEqual(
      copy.order.map((id) => names.find((item) => item.id === id)?.title),
      ["Order Show 1", "Order Show 2", "Order Show 0"],
    );
    // The copy is her own: moving titles in it leaves the original alone.
    await save(carol, {
      type: "reorderGroup",
      groupId: result.groupId,
      itemIds: [copy.order[2]],
    });
    assert.deepEqual((await listOf(alice, groupId)).order, [
      found[1],
      found[2],
      found[0],
    ]);
  });

  test("a group never ordered shares and imports without an order", async () => {
    const groupId = `g6-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Franchise",
      itemIds: [found[0], found[1]],
    });
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken!;
    assert.equal((await loadShared(token, bob))?.ranked, false);
    const result = await importGroup(bob, token);
    assert.ok(result.ok);
    assert.equal((await load(bob)).orders[result.groupId], undefined);
  });
});
