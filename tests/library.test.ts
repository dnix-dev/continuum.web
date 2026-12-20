// Saving rules against the local database. Skipped when none is configured.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import type { LibraryOp } from "@/lib/libraryOps";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

describe("saving a library", { skip: !local && "no local database" }, () => {
  let db: typeof import("@/server/db").db;
  let applyOp: typeof import("@/server/library/apply").applyOp;
  let load: typeof import("@/server/library/load").loadLibrary;
  let loadShared: typeof import("@/server/sharing/shared").loadSharedGroup;
  let importGroup: typeof import("@/server/sharing/importGroup").importSharedGroup;
  let previewGroup: typeof import("@/server/sharing/importGroup").previewSharedGroup;
  let searchGroups: typeof import("@/server/sharing/searchGroups").searchSharedGroups;
  let setSharing: typeof import("@/server/sharing/searchGroups").setShowSharedGroups;
  let withTitle: typeof import("@/server/sharing/searchGroups").groupsWithTitle;
  let presets: typeof import("@/server/sharing/searchGroups").topSharedGroups;
  let parse: typeof import("@/server/library/validate").parseOp;
  // A made-up show stored as if just fetched, so no source is called.
  const externalId = `tv:9${String(Date.now()).slice(-9)}`;
  const resultId = `tmdb:${externalId}`;
  const users: string[] = [];
  // Shows a test made for itself, removed after the users are.
  const extraShows: string[] = [];
  const run = Date.now().toString(36);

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
  /** As the server action does it: check the data, then apply. */
  const save = (userId: string, op: LibraryOp) => applyOp(userId, parse(op));
  const item = async (userId: string, itemId: string) =>
    (await load(userId)).items.find((entry) => entry.id === itemId)!;
  const titles = async (userId: string, itemId: string) =>
    (await item(userId, itemId)).entries.map((entry) => entry.title);

  let alice: string;
  let bob: string;
  const show = `show-${run}`;
  // One title from search that Alice has, the same in every test.
  const searchTitle = `search-${run}`;

  before(async () => {
    ({ db } = await import("@/server/db"));
    ({ applyOp } = await import("@/server/library/apply"));
    ({ loadLibrary: load } = await import("@/server/library/load"));
    ({ loadSharedGroup: loadShared } = await import("@/server/sharing/shared"));
    ({ importSharedGroup: importGroup, previewSharedGroup: previewGroup } =
      await import("@/server/sharing/importGroup"));
    ({
      searchSharedGroups: searchGroups,
      setShowSharedGroups: setSharing,
      topSharedGroups: presets,
      groupsWithTitle: withTitle,
    } = await import("@/server/sharing/searchGroups"));
    ({ parseOp: parse } = await import("@/server/library/validate"));
    const { storeCatalog } = await import("@/server/search/catalog");
    await storeCatalog({
      source: "TMDB",
      externalId,
      type: "series",
      title: "Shared Show",
      entries: [1, 2, 3].map((number) => ({
        externalId: `e${number}`,
        title: `Part ${number}`,
        season: 1,
        number,
      })),
    });
    alice = await newUser("alice");
    bob = await newUser("bob");
    await save(alice, {
      type: "addFromSearch",
      itemId: searchTitle,
      resultId,
    });
    await save(alice, {
      type: "addCustom",
      itemId: show,
      input: { title: " My Show ", type: "series", count: 4, done: 2 },
    });
  });

  after(async () => {
    await db.user.deleteMany({ where: { id: { in: users } } });
    await db.catalogTitle.deleteMany({
      where: { externalId: { in: [externalId, ...extraShows] } },
    });
    await db.$disconnect();
  });

  test("a typed-in special is kept, and cleared by marking it a movie", async () => {
    const films = `specials-${run}`;
    const special = `special-${run}`;
    const entryOf = async () =>
      (await item(alice, films)).entries.find((e) => e.id === special)!;
    await save(alice, {
      type: "addCustom",
      itemId: films,
      input: { title: "Specials", type: "movie", count: 1, done: 0 },
    });
    await save(alice, {
      type: "addMovie",
      itemId: films,
      entryId: special,
      title: "A Special",
      isSpecial: true,
    });
    assert.equal((await entryOf()).isSpecial, true);

    assert.throws(
      () =>
        parse({
          type: "addMovie",
          itemId: films,
          entryId: "x",
          title: "T",
          isSpecial: "yes",
        }),
      "a flag must be true or false",
    );
    await save(alice, {
      type: "setShort",
      itemId: films,
      entryId: special,
      isShort: false,
    });
    assert.equal((await entryOf()).isSpecial, false);
    assert.equal((await entryOf()).isShort, false);
  });

  test("a release can be marked as a short film, by its owner only", async () => {
    const films = `films-${run}`;
    const short = `short-${run}`;
    const entryOf = async () =>
      (await item(alice, films)).entries.find((e) => e.id === short)!;
    await save(alice, {
      type: "addCustom",
      itemId: films,
      input: { title: "Films", type: "movie", count: 1, done: 0 },
    });
    await save(alice, {
      type: "addMovie",
      itemId: films,
      entryId: short,
      title: "A Short",
      isShort: true,
      tmdbId: 123,
    });
    assert.equal((await entryOf()).tmdbId, 123, "kept for More info");
    assert.equal((await entryOf()).isShort, true);

    const unmark = {
      type: "setShort",
      itemId: films,
      entryId: short,
      isShort: false,
    } as const;
    await assert.rejects(save(bob, unmark), "not theirs");
    assert.equal((await entryOf()).isShort, true);
    await save(alice, unmark);
    assert.equal((await entryOf()).isShort, false);
    const stop = {
      type: "setPosition",
      itemId: films,
      entryId: short,
      position: 5,
    } as const;
    await assert.rejects(save(bob, stop), "not theirs");
    await save(alice, stop);
    await save(alice, {
      type: "setEntryNote",
      itemId: films,
      entryId: short,
      note: "the snowmen",
    });
    assert.equal((await entryOf()).position, 5);
    assert.ok((await entryOf()).positionAt, "says when");
    assert.equal((await entryOf()).note, "the snowmen");

    await save(alice, {
      type: "setWatched",
      itemId: films,
      entries: [{ id: short, watched: true }],
      progressAt: Date.now(),
    });
    assert.equal((await entryOf()).position, undefined, "finished");
    assert.equal((await entryOf()).note, "the snowmen");
    await assert.rejects(save(alice, stop), "no time once finished");
    // Undo sends the stopping point back.
    await save(alice, {
      type: "setWatched",
      itemId: films,
      entries: [{ id: short, watched: false, position: 5 }],
      progressAt: null,
    });
    assert.equal((await entryOf()).position, 5);
    await save(alice, { type: "removeItems", itemIds: [films] });
  });

  test("a comic is added part read, and a low total can be lifted", async () => {
    const id = `9${String(Date.now()).slice(-9)}`;
    const stored = await db.catalogTitle.create({
      data: {
        source: "MANGAUPDATES",
        externalId: `series:${id}`,
        type: "MANGA",
        title: "Made-up manga",
        fetchedAt: new Date(),
        entries: {
          create: [1, 2, 3, 4, 5].map((number) => ({
            externalId: String(number),
            title: `Chapter ${number}`,
            number,
            sortKey: number * 1000,
          })),
        },
      },
    });
    extraShows.push(stored.id);
    const itemId = `manga-${run}`;
    await save(alice, {
      type: "addFromSearch",
      itemId,
      resultId: `mangaupdates:series:${id}`,
      chapters: 3,
      read: 2,
    });
    const watched = async () =>
      (await item(alice, itemId)).entries.map((entry) => entry.watched);
    assert.deepEqual(await watched(), [true, true, false]);
    await assert.rejects(save(bob, { type: "liftChapterLimit", itemId }));
    await save(alice, { type: "liftChapterLimit", itemId });
    assert.deepEqual(await watched(), [true, true, false, false, false]);
  });

  test("chapters can start at 0", async () => {
    const zero = `zero-${run}`;
    const input = {
      title: "Prologue",
      type: "manga",
      count: 2,
      fromZero: true,
      done: 1,
    } as const;
    await save(alice, { type: "addCustom", itemId: zero, input });
    assert.deepEqual(
      (await item(alice, zero)).entries.map((e) => [e.title, e.watched]),
      [
        ["Chapter 0", true],
        ["Chapter 1", false],
        ["Chapter 2", false],
      ],
    );
    assert.throws(() =>
      parse({
        type: "addCustom",
        itemId: "x",
        input: { ...input, fromZero: false, count: 0, done: 0 },
      }),
    );
    await save(alice, { type: "removeItems", itemIds: [zero] });
  });

  test("an added title comes back as it was entered", async () => {
    const saved = await item(alice, show);
    assert.equal(saved.title, "My Show");
    assert.equal(saved.custom, true);
    assert.deepEqual(
      saved.entries.map((e) => [e.title, e.watched]),
      [
        ["Episode 1", true],
        ["Episode 2", true],
        ["Episode 3", false],
        ["Episode 4", false],
      ],
    );
  });

  test("ticks, dates and last progress are kept", async () => {
    const at = new Date().toISOString();
    await save(alice, {
      type: "setWatched",
      itemId: show,
      entries: [{ id: `${show}-3`, watched: true, watchedAt: at }],
      progressAt: Date.parse(at),
    });
    const saved = await item(alice, show);
    assert.equal(saved.entries[2].watchedAt, at);
    assert.equal(saved.progressAt, Date.parse(at));
  });

  test("renaming, moving, adding and deleting keep the order", async () => {
    await save(alice, {
      type: "renameEntry",
      itemId: show,
      entryId: `${show}-1`,
      title: "Pilot",
    });
    await save(alice, {
      type: "moveEntry",
      itemId: show,
      entryId: `${show}-4`,
      targetId: `${show}-1`,
    });
    await save(alice, {
      type: "addEntry",
      itemId: show,
      entryId: `new-${run}`,
      number: 5,
      title: "",
    });
    await save(alice, {
      type: "removeEntry",
      itemId: show,
      entryId: `${show}-2`,
    });
    assert.deepEqual(await titles(alice, show), [
      "Episode 4",
      "Pilot",
      "Episode 3",
      "Episode 5",
    ]);
  });

  test("a deleted entry can be put back", async () => {
    const before_ = await item(alice, show);
    const entry = before_.entries[1];
    await save(alice, { type: "removeEntry", itemId: show, entryId: entry.id });
    await save(alice, { type: "restoreEntry", itemId: show, entry, index: 1 });
    assert.deepEqual(
      await titles(alice, show),
      before_.entries.map((e) => e.title),
    );
  });

  test("source episodes you deleted come back, only for their owner", async () => {
    const mine = `hidden-a-${run}`;
    const theirs = `hidden-b-${run}`;
    // Its own show, so the shared one above stays free for the next test.
    const own = `tv:7${String(Date.now()).slice(-9)}`;
    const { storeCatalog } = await import("@/server/search/catalog");
    extraShows.push(own);
    await storeCatalog({
      source: "TMDB",
      externalId: own,
      type: "series",
      title: "Hidden Show",
      entries: [1, 2, 3].map((number) => ({
        externalId: `h${number}`,
        title: `Part ${number}`,
        season: 1,
        number,
      })),
    });
    const first = await save(alice, {
      type: "addFromSearch",
      itemId: mine,
      resultId: `tmdb:${own}`,
    });
    await save(bob, {
      type: "addFromSearch",
      itemId: theirs,
      resultId: `tmdb:${own}`,
    });
    const [one, two] = first!.entries;
    for (const gone of [one, two]) {
      await save(alice, {
        type: "removeEntry",
        itemId: mine,
        entryId: gone.id,
      });
    }
    assert.equal((await item(alice, mine)).entries.length, 1);

    // Someone else's title can't be changed by naming its entries.
    await assert.rejects(
      save(bob, { type: "restoreHidden", itemId: mine, entryIds: [one.id] }),
      "not theirs",
    );
    assert.equal((await item(alice, mine)).entries.length, 1);

    await save(alice, {
      type: "restoreHidden",
      itemId: mine,
      entryIds: [one.id, two.id],
    });
    assert.equal((await item(alice, mine)).entries.length, 3);
    // Bob's copy was never touched.
    assert.equal((await item(bob, theirs)).entries.length, 3);
  });

  test("many moves into one gap still keep the right order", async () => {
    const id = `gap-${run}`;
    await save(alice, {
      type: "addCustom",
      itemId: id,
      input: { title: "Gap", type: "series", count: 3, done: 0 },
    });
    // Swapping the last two again and again halves the gap each time.
    let expected = ["Episode 1", "Episode 2", "Episode 3"];
    for (let i = 0; i < 45; i++) {
      const entries = (await item(alice, id)).entries;
      await save(alice, {
        type: "moveEntry",
        itemId: id,
        entryId: entries[2].id,
        targetId: entries[1].id,
      });
      expected = [expected[0], expected[2], expected[1]];
      assert.deepEqual(await titles(alice, id), expected, `move ${i + 1}`);
    }
  });

  test("a title from search is shared, but each user's changes are not", async () => {
    // Alice's copy is the one from setup; Bob adds his own.
    const a = searchTitle;
    const b = `dune-b-${run}`;
    await save(bob, {
      type: "addFromSearch",
      itemId: b,
      resultId: resultId,
    });
    const original = (await item(alice, a)).entries;
    const [one] = original;
    await save(alice, {
      type: "renameEntry",
      itemId: a,
      entryId: one.id,
      title: "Mine",
    });
    await save(alice, {
      type: "removeEntry",
      itemId: a,
      entryId: original[1].id,
    });
    assert.equal((await item(bob, b)).entries[0].id, one.id);
    assert.deepEqual(
      await titles(bob, b),
      original.map((e) => e.title),
    );
    assert.equal((await titles(alice, a))[0], "Mine");
  });

  test("a second movie makes a collection", async () => {
    const id = `film-${run}`;
    await save(alice, {
      type: "addCustom",
      itemId: id,
      input: { title: "Film", type: "movie", count: 1, done: 1 },
    });
    await save(alice, {
      type: "addMovie",
      itemId: id,
      entryId: `seq-${run}`,
      title: "Film 2",
      year: "2012",
    });
    const saved = await item(alice, id);
    assert.equal(saved.type, "collection");
    assert.equal(saved.entries[1].releaseDate, "2012");
  });

  test("groups and custom types last only while used", async () => {
    const pod = `pod-${run}`;
    await save(alice, {
      type: "addCustom",
      itemId: pod,
      input: {
        title: "Pod",
        type: "custom:listen:episode:Podcast",
        count: 2,
        done: 0,
      },
    });
    await save(alice, {
      type: "createGroup",
      groupId: `g-${run}`,
      name: "Mix",
      itemIds: [pod, show],
    });
    let data = await load(alice);
    assert.equal(data.groups[`g-${run}`], "Mix");
    assert.equal(
      (await item(alice, pod)).type,
      "custom:listen:episode:Podcast",
    );
    await save(alice, {
      type: "removeFromGroup",
      groupId: `g-${run}`,
      itemIds: [pod, show],
    });
    await save(alice, { type: "removeItems", itemIds: [pod] });
    data = await load(alice);
    assert.deepEqual(data.groups, {});
    assert.equal(await db.customType.count({ where: { userId: alice } }), 0);
  });

  test("a title can be in two groups, and leaving one keeps the other", async () => {
    const one = `m1-${run}`;
    const two = `m2-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId: two,
      name: "Two",
      itemIds: [show],
    });
    await save(alice, {
      type: "createGroup",
      groupId: one,
      name: "One",
      itemIds: [show],
    });
    assert.deepEqual(
      [...(await item(alice, show)).groupIds!].sort(),
      [one, two].sort(),
    );
    await save(alice, {
      type: "removeFromGroup",
      groupId: one,
      itemIds: [show],
    });
    assert.deepEqual((await item(alice, show)).groupIds, [two]);
    // Tidy up, so the group tests after this start from no groups.
    await save(alice, {
      type: "removeFromGroup",
      groupId: two,
      itemIds: [show],
    });
    assert.equal((await load(alice)).groups[one], undefined);
    assert.equal((await load(alice)).groups[two], undefined);
  });

  test("view choices don't count as edits", async () => {
    const before_ = (await item(alice, show)).updatedAt;
    await save(alice, {
      type: "updateItem",
      itemId: show,
      newestFirst: true,
      suggestionDismissed: true,
    });
    const data = await load(alice);
    assert.equal((await item(alice, show)).updatedAt, before_);
    assert.ok(data.newestFirst.includes(show) && data.dismissed.includes(show));
  });

  test("one user can't read or change another's library", async () => {
    // Bob's own title from the test above.
    const bobs = `dune-b-${run}`;
    await save(bob, {
      type: "createGroup",
      groupId: `bg-${run}`,
      name: "Bob's",
      itemIds: [bobs],
    });
    const mine = await item(alice, show);
    const attempts: LibraryOp[] = [
      {
        type: "setWatched",
        itemId: show,
        entries: [{ id: `${show}-1`, watched: false }],
        progressAt: null,
      },
      {
        type: "renameEntry",
        itemId: show,
        entryId: `${show}-1`,
        title: "Hacked",
      },
      { type: "removeEntry", itemId: show, entryId: `${show}-1` },
      { type: "updateItem", itemId: show, notes: "Hacked" },
      { type: "removeItems", itemIds: [show] },
      { type: "removeFromGroup", groupId: `bg-${run}`, itemIds: [show] },
      { type: "createGroup", groupId: `x-${run}`, name: "x", itemIds: [show] },
      {
        type: "addCustom",
        itemId: show,
        input: { title: "Over", type: "series", count: 1, done: 0 },
      },
    ];
    for (const op of attempts) await assert.rejects(save(bob, op), op.type);
    // Nor put their own title into Bob's group, or an entry from elsewhere.
    await assert.rejects(
      save(alice, {
        type: "addToGroup",
        itemIds: [show],
        groupId: `bg-${run}`,
      }),
    );
    await assert.rejects(
      save(alice, {
        type: "renameGroup",
        groupId: `bg-${run}`,
        name: "Hacked",
      }),
    );
    assert.ok(!(await load(bob)).items.some((entry) => entry.id === show));
    assert.deepEqual(await item(alice, show), mine);
  });

  test("a shared group says what it is: series or recommendations", async () => {
    const groupId = `sk-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Kinds",
      itemIds: [show],
    });
    const row = () => db.group.findUniqueOrThrow({ where: { id: groupId } });

    // Sharing needs an answer, and only the two are accepted.
    await assert.rejects(async () =>
      save(alice, { type: "shareGroup", groupId } as unknown as LibraryOp),
    );
    await assert.rejects(async () =>
      save(alice, {
        type: "shareGroup",
        groupId,
        kind: "playlist",
      } as unknown as LibraryOp),
    );
    assert.equal((await row()).shareToken, null);

    await save(alice, { type: "shareGroup", groupId, kind: "series" });
    assert.equal((await row()).kind, "series");
    assert.equal((await load(alice)).kinds[groupId], "series");

    // Changed later, by its owner only.
    await save(alice, {
      type: "setShareKind",
      groupId,
      kind: "recommendations",
    });
    assert.equal((await row()).kind, "recommendations");
    await assert.rejects(
      save(bob, { type: "setShareKind", groupId, kind: "series" }),
    );
    assert.equal((await row()).kind, "recommendations");

    // Stopping clears it; a group that isn't shared takes none.
    await save(alice, { type: "unshareGroup", groupId });
    assert.equal((await row()).kind, null);
    await save(alice, { type: "setShareKind", groupId, kind: "series" });
    assert.equal((await row()).kind, null);
    assert.equal((await load(alice)).kinds[groupId], undefined);
  });

  test("a series is ordered by release, timeline or its own order", async () => {
    const groupId = `so-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Franchise",
      itemIds: [show, searchTitle],
    });
    // The one added first is the newer one.
    await db.libraryItem.update({ where: { id: show }, data: { year: 2010 } });
    await db.libraryItem.update({
      where: { id: searchTitle },
      data: { year: 1999 },
    });
    const placed = async () =>
      (
        await db.groupMembership.findMany({
          where: { groupId },
          orderBy: { position: { sort: "asc", nulls: "last" } },
          select: { itemId: true, position: true },
        })
      ).map((row) => row.itemId);
    const row = () => db.group.findUniqueOrThrow({ where: { id: groupId } });

    // Only a series is ordered; a refused word changes nothing.
    await assert.rejects(async () =>
      save(alice, {
        type: "setShareOrder",
        groupId,
        order: "random",
      } as unknown as LibraryOp),
    );

    // By release: put in year order when it is shared.
    await save(alice, {
      type: "shareGroup",
      groupId,
      kind: "series",
      order: "release",
    });
    assert.equal((await row()).seriesOrder, "release");
    assert.deepEqual(await placed(), [searchTitle, show]);
    assert.equal((await load(alice)).seriesOrders[groupId], "release");

    // Their own order: nothing is moved; the order is only said.
    await save(alice, {
      type: "reorderGroup",
      groupId,
      itemIds: [show, searchTitle],
    });
    await save(alice, { type: "setShareOrder", groupId, order: "timeline" });
    assert.equal((await row()).seriesOrder, "timeline");
    assert.deepEqual(await placed(), [show, searchTitle]);

    // Back to release sorts again; only the owner can say it.
    await assert.rejects(
      save(bob, { type: "setShareOrder", groupId, order: "release" }),
    );
    await save(alice, { type: "setShareOrder", groupId, order: "release" });
    assert.deepEqual(await placed(), [searchTitle, show]);

    // A group of picks has no order, and stopping clears it.
    await save(alice, {
      type: "setShareKind",
      groupId,
      kind: "recommendations",
    });
    assert.equal((await row()).seriesOrder, null);
    await save(alice, { type: "setShareOrder", groupId, order: "release" });
    assert.equal((await row()).seriesOrder, null);
    await save(alice, { type: "setShareKind", groupId, kind: "series" });
    assert.equal((await row()).seriesOrder, "custom");
    await save(alice, { type: "unshareGroup", groupId });
    assert.equal((await row()).seriesOrder, null);
  });

  test("sharing a group gives a link; stopping kills it and keeps the titles", async () => {
    const groupId = `sg-${run}`;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Shared list",
      itemIds: [show],
    });
    const before = await item(alice, show);
    const row = () => db.group.findUniqueOrThrow({ where: { id: groupId } });

    assert.equal((await row()).shareToken, null);
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    const first = (await row()).shareToken;
    assert.ok(first && first.length >= 30, "a link token is made");
    assert.ok((await row()).sharedAt, "the share time is kept");

    // Sharing again keeps the same link.
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    assert.equal((await row()).shareToken, first);

    // Someone else cannot share or stop it.
    await assert.rejects(
      save(bob, { type: "shareGroup", groupId, kind: "recommendations" }),
    );
    await assert.rejects(save(bob, { type: "unshareGroup", groupId }));
    assert.equal((await row()).shareToken, first);

    await save(alice, { type: "unshareGroup", groupId });
    const stopped = await row();
    assert.equal(stopped.shareToken, null);
    assert.equal(stopped.sharedAt, null);
    // The title, its progress and its place in the group are untouched.
    assert.deepEqual(await item(alice, show), before);

    // Sharing again makes a new link; the old one does not come back.
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    assert.notEqual((await row()).shareToken, first);
  });

  test("a shared group shows titles from search, and typed-in ones unless switched off; a stopped link shows nothing", async () => {
    const groupId = `sg-${run}`;
    const custom = `cust-${run}`;
    // A title from search that Alice already has (her library holds one).
    const searched = (
      await db.libraryItem.findFirstOrThrow({
        where: { id: searchTitle },
      })
    ).id;
    await save(alice, {
      type: "addCustom",
      itemId: custom,
      input: { title: "Mine", type: "series", count: 1, done: 0 },
    });
    await save(alice, {
      type: "addToGroup",
      groupId,
      itemIds: [searched, custom],
    });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken;
    assert.ok(token);

    const shared = await loadShared(token);
    assert.ok(shared);
    assert.equal(shared.name, "Shared list");
    // A new link includes the titles typed in by hand, marked as such.
    assert.ok(
      shared.titles.some((title) => title.id === searched && !title.own),
    );
    assert.ok(shared.titles.some((title) => title.id === custom && title.own));
    // Switched off, only the titles from search go out.
    await save(alice, { type: "setShareOwnTitles", groupId, on: false });
    const searchOnly = await loadShared(token);
    assert.ok(searchOnly);
    assert.deepEqual(
      searchOnly.titles.map((title) => title.id),
      [searched],
      "the title the user made is left out",
    );
    const sharer = await db.user.findUniqueOrThrow({ where: { id: alice } });
    assert.equal(shared.sharer.name, sharer.name);

    assert.equal(await loadShared("no-such-link"), null);
    await save(alice, { type: "unshareGroup", groupId });
    assert.equal(await loadShared(token), null, "the old link is dead");
  });

  test("importing a shared group keeps titles the viewer has, adds the rest, and counts the copy", async () => {
    const groupId = `sg-${run}`;
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    // This one is about titles from search only.
    await save(alice, { type: "setShareOwnTitles", groupId, on: false });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken!;
    const searched = await db.libraryItem.findFirstOrThrow({
      where: { id: searchTitle },
      include: { catalogTitle: true },
    });
    await save(alice, { type: "addToGroup", groupId, itemIds: [searched.id] });
    const { source, externalId, id: catalogId } = searched.catalogTitle!;
    const sourceId = `${source.toLowerCase()}:${externalId}`;

    // Bob already has this title, with his own place for it.
    let bobHas = (
      await db.libraryItem.findFirst({
        where: { userId: bob, catalogTitleId: catalogId },
      })
    )?.id;
    if (!bobHas) {
      bobHas = `bob-has-${run}`;
      await save(bob, {
        type: "addFromSearch",
        itemId: bobHas,
        resultId: sourceId,
      });
    }

    const bobResult = await importGroup(bob, token);
    assert.ok(bobResult.ok, "bob can add the group");
    const bobItems = (await load(bob)).items.filter(
      (entry) => entry.sourceId === sourceId,
    );
    assert.equal(bobItems.length, 1, "no second copy of the title");
    assert.equal(bobItems[0].id, bobHas, "his own title is the one kept");
    assert.ok(bobItems[0].groupIds?.includes(bobResult.groupId));
    assert.equal((await load(bob)).groups[bobResult.groupId], "Shared list");

    // Carol has nothing: the title is added from the catalogue.
    const carol = await newUser("carol");
    const carolResult = await importGroup(carol, token);
    assert.ok(carolResult.ok, "carol can add the group");
    const carolItems = (await load(carol)).items;
    assert.equal(carolItems.length, 1);
    assert.equal(carolItems[0].sourceId, sourceId);
    assert.ok(carolItems[0].groupIds?.includes(carolResult.groupId));

    assert.equal(
      (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
        .importCount,
      2,
    );

    // Deleting the copy and adding it again does not count a second time.
    await db.group.deleteMany({ where: { id: carolResult.groupId } });
    for (let round = 0; round < 3; round += 1) {
      const again = await importGroup(carol, token);
      assert.ok(again.ok, "carol can add it again after deleting her copy");
      await db.group.deleteMany({ where: { id: again.groupId } });
    }
    assert.equal(
      (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
        .importCount,
      2,
      "adding and deleting again leaves the count where it was",
    );

    // Once stopped, the link brings nothing.
    await save(alice, { type: "unshareGroup", groupId });
    assert.deepEqual(await importGroup(carol, token), {
      ok: false,
      reason: "gone",
    });
  });

  test("shared groups turn up by name for others, not for their owner, and not once the viewer turns them off", async () => {
    const groupId = `sg-${run}`;
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken!;

    // A new link is private until its owner lists it.
    const unlisted = await searchGroups(bob, "shared LIST");
    assert.ok(
      unlisted.status === "ok" &&
        !unlisted.groups.some((group) => group.token === token),
      "a new link is not listed",
    );
    await save(alice, { type: "setShareListed", groupId, on: true });

    const found = await searchGroups(bob, "shared LIST");
    assert.equal(found.status, "ok");
    const hit =
      found.status === "ok"
        ? found.groups.find((group) => group.token === token)
        : undefined;
    assert.ok(hit, "bob finds alice's group, ignoring case");
    assert.equal(hit.name, "Shared list");
    assert.equal(
      hit.count,
      3,
      "the titles typed in are counted, as a new link includes them",
    );
    // Switched off, only the titles from search are counted.
    await save(alice, { type: "setShareOwnTitles", groupId, on: false });
    const searchOnly = await searchGroups(bob, "shared LIST");
    const onlySearch =
      searchOnly.status === "ok"
        ? searchOnly.groups.find((group) => group.token === token)
        : undefined;
    assert.equal(onlySearch?.count, 1, "only titles from search are counted");

    // Exact match: the whole group name, ignoring case; nothing looser.
    const exactNames = async (words: string) => {
      const answer = await searchGroups(bob, words, "imports", true);
      return answer.status === "ok"
        ? answer.groups.filter((group) => group.token === token)
        : [];
    };
    assert.equal((await exactNames("SHARED list")).length, 1);
    assert.equal((await exactNames("shared")).length, 0, "part of the name");
    assert.equal((await exactNames("sharedlist")).length, 0, "not joined");

    const own = await searchGroups(alice, "shared list");
    assert.ok(
      own.status === "ok" && own.groups.every((group) => group.token !== token),
      "her own group is not offered back to her",
    );

    await setSharing(bob, false);
    assert.deepEqual(await searchGroups(bob, "shared list"), { status: "off" });
    await setSharing(bob, true);

    await save(alice, { type: "unshareGroup", groupId });
    const after = await searchGroups(bob, "shared list");
    assert.ok(
      after.status === "ok" &&
        after.groups.every((group) => group.token !== token),
      "a stopped group is not found",
    );
  });

  test("a shared group is offered for a title typed in inside it, only while listed and passed on", async () => {
    const groupId = `sgt-${run}`;
    const itemId = `own-t-${run}`;
    await save(alice, {
      type: "addCustom",
      itemId,
      input: { title: "Zorblax Chronicle", type: "manga", count: 4, done: 0 },
    });
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Weird finds",
      itemIds: [itemId],
    });
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken!;
    const hits = async (who: string, words: string) => {
      const answer = await withTitle(who, words);
      return answer.status === "ok"
        ? answer.groups.filter((group) => group.token === token)
        : [];
    };

    // A new link is private until its owner lists it.
    assert.equal((await hits(bob, "zorblax")).length, 0, "a link-only group");
    await save(alice, { type: "setShareListed", groupId, on: true });

    // Exact match: only the title as typed, none of the spacing forgiveness.
    const exactHits = async (words: string) => {
      const answer = await withTitle(bob, words, true);
      return answer.status === "ok"
        ? answer.groups.filter((group) => group.token === token)
        : [];
    };
    assert.equal((await exactHits("zorblax chronicle")).length, 1);
    assert.equal((await exactHits("  ZORBLAX   Chronicle ")).length, 1);
    assert.equal((await exactHits("zorblax")).length, 0, "part of the title");
    assert.equal((await exactHits("Zorb lax chron")).length, 0, "not spaced");
    assert.equal((await exactHits("zorblaxchronicle")).length, 0, "not joined");

    // Found by the title, in any spacing, saying which title matched.
    const found = await hits(bob, "Zorb lax chron");
    assert.equal(found.length, 1);
    assert.deepEqual(found[0].includes, {
      title: "Zorblax Chronicle",
      more: 0,
    });
    assert.equal(found[0].count, 1);
    assert.equal((await hits(bob, "nothing like it")).length, 0);
    assert.equal((await hits(bob, "zo")).length, 0, "two letters are too few");
    assert.equal(
      (await hits(alice, "zorblax")).length,
      0,
      "not your own group",
    );

    // Not passed on, or shared groups turned off: not offered.
    await save(alice, { type: "setShareOwnTitles", groupId, on: false });
    assert.equal((await hits(bob, "zorblax")).length, 0, "titles kept private");
    await save(alice, { type: "setShareOwnTitles", groupId, on: true });
    await setSharing(bob, false);
    assert.deepEqual(await withTitle(bob, "zorblax"), { status: "off" });
    await setSharing(bob, true);
    assert.equal((await hits(bob, "zorblax")).length, 1);

    await save(alice, { type: "unshareGroup", groupId });
    assert.equal((await hits(bob, "zorblax")).length, 0, "a stopped group");
  });

  test("presets: most-imported shared groups first, none of your own, none when turned off", async () => {
    const one = `sg-${run}`;
    const two = `sg2-${run}`;
    const searched = (
      await db.libraryItem.findFirstOrThrow({
        where: { id: searchTitle },
      })
    ).id;
    await save(alice, {
      type: "createGroup",
      groupId: two,
      name: "Second list",
      itemIds: [searched],
    });
    await save(alice, {
      type: "shareGroup",
      groupId: one,
      kind: "recommendations",
    });
    await save(alice, {
      type: "shareGroup",
      groupId: two,
      kind: "recommendations",
    });
    await save(alice, { type: "setShareListed", groupId: one, on: true });
    await save(alice, { type: "setShareListed", groupId: two, on: true });
    const tokenOf = async (id: string) =>
      (await db.group.findUniqueOrThrow({ where: { id } })).shareToken!;
    const tokenOne = await tokenOf(one);
    const tokenTwo = await tokenOf(two);
    // The first has no imports, which still shows; the second is more imported.
    await db.group.update({ where: { id: one }, data: { importCount: 0 } });
    await db.group.update({ where: { id: two }, data: { importCount: 5 } });

    const dan = await newUser("dan");
    const list = await presets(dan);
    assert.equal(list.status, "ok");
    if (list.status !== "ok") return;
    const tokens = list.groups.map((group) => group.token);
    assert.ok(tokens.includes(tokenOne), "a group with no imports still shows");
    assert.ok(
      tokens.indexOf(tokenTwo) < tokens.indexOf(tokenOne),
      "the more imported group comes first",
    );

    const own = await presets(alice);
    assert.ok(
      own.status === "ok" &&
        own.groups.every((group) => group.token !== tokenOne),
    );

    await setSharing(dan, false);
    assert.deepEqual(await presets(dan), { status: "off" });
    await setSharing(dan, true);

    await save(alice, { type: "unshareGroup", groupId: one });
    await save(alice, { type: "unshareGroup", groupId: two });
  });

  test("the owner cannot copy their own shared group, and the page says it is theirs", async () => {
    const groupId = `own-${run}`;
    const searched = (
      await db.libraryItem.findFirstOrThrow({
        where: { id: searchTitle },
      })
    ).id;
    await save(alice, {
      type: "createGroup",
      groupId,
      name: "Only mine",
      itemIds: [searched],
    });
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken!;

    const groupsBefore = await db.group.count({ where: { userId: alice } });
    assert.deepEqual(await importGroup(alice, token), {
      ok: false,
      reason: "own",
    });
    assert.equal(
      await db.group.count({ where: { userId: alice } }),
      groupsBefore,
      "no copy is made",
    );

    assert.equal((await loadShared(token, alice))?.mine, true);
    assert.equal((await loadShared(token, bob))?.mine, false);

    await save(alice, { type: "unshareGroup", groupId });
  });

  test("importing joins a group you already have with the same name, not a second one", async () => {
    const groupId = `sg-${run}`;
    await save(alice, { type: "shareGroup", groupId, kind: "recommendations" });
    // This one is about titles from search only.
    await save(alice, { type: "setShareOwnTitles", groupId, on: false });
    const token = (await db.group.findUniqueOrThrow({ where: { id: groupId } }))
      .shareToken!;

    const erin = await newUser("erin");
    const own = `erin-own-${run}`;
    await save(erin, {
      type: "addCustom",
      itemId: own,
      input: { title: "Own", type: "series", count: 1, done: 0 },
    });
    const erinGroup = `erin-g-${run}`;
    await save(erin, {
      type: "createGroup",
      groupId: erinGroup,
      name: "SHARED list",
      itemIds: [own],
    });
    const groupsBefore = await db.group.count({ where: { userId: erin } });

    // The confirm is told it will join her group, and that none are kept yet.
    const preview = await previewGroup(erin, token);
    assert.ok(preview.ok);
    if (!preview.ok) return;
    assert.equal(preview.mergeInto, "SHARED list");
    assert.deepEqual(
      preview.titles.filter((title) => title.owned),
      [],
    );
    assert.equal(preview.titles.length, 1);

    const result = await importGroup(erin, token);
    assert.ok(result.ok, "erin can add the group");
    assert.equal(result.groupId, erinGroup, "it joins her group of that name");
    assert.equal(
      await db.group.count({ where: { userId: erin } }),
      groupsBefore,
      "no second group of that name",
    );
    const members = (await load(erin)).items.filter((entry) =>
      entry.groupIds?.includes(erinGroup),
    );
    assert.equal(members.length, 2, "her own title and the copied one");

    // She has all of it now, in a group that was not added from this link: it
    // can't be added again until that group is gone, and the page says whose.
    const refused = { ok: false, reason: "holds" };
    assert.deepEqual(await importGroup(erin, token), refused);
    assert.deepEqual(await previewGroup(erin, token), refused);
    const page = await loadShared(token, erin);
    assert.equal(page?.added, false, "not added from this link");
    assert.equal(page?.holdsGroup?.id, erinGroup, "it names her group");
    await save(erin, {
      type: "removeFromGroup",
      groupId: erinGroup,
      itemIds: members.map((entry) => entry.id),
    });
    const after = await loadShared(token, erin);
    assert.equal(after?.added, false);
    assert.equal(after?.holdsGroup, undefined, "nothing holds it any more");

    await save(alice, { type: "unshareGroup", groupId });
  });

  test("bad data is refused before it reaches the database", () => {
    const bad: unknown[] = [
      null,
      { type: "dropTables" },
      { type: "updateItem", itemId: show, notes: "a".repeat(1001) },
      { type: "renameEntry", itemId: show, entryId: "x", title: " " },
      {
        type: "addCustom",
        itemId: "x",
        input: { title: "x", type: "podcast", count: 1, done: 0 },
      },
      {
        type: "addCustom",
        itemId: "x",
        input: { title: "x", type: "series", count: 2001, done: 0 },
      },
      { type: "removeItems", itemIds: [{ not: "" }] },
      { type: "removeItems", itemIds: "all" },
    ];
    for (const value of bad)
      assert.throws(() => parse(value), JSON.stringify(value)?.slice(0, 60));
  });
});
