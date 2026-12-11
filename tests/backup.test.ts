// A backup against the local database. Skipped when none is configured.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { backupName } from "@/lib/backup";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
const local = url && ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

test("the file is named for its date and time, where the reader is", () => {
  const at = new Date("2026-12-11T20:05:09Z");
  assert.equal(backupName(at), "continuum-backup-2026-12-11-200509.json");
  // Manila is 8 hours ahead, which is already the next day.
  assert.equal(backupName(at, -480), "continuum-backup-2026-12-12-040509.json");
  assert.equal(backupName(at, NaN), "continuum-backup-2026-12-11-200509.json");
});

describe(
  "backing up a library",
  { skip: !local && "no local database" },
  () => {
    let db: typeof import("@/server/db").db;
    let build: typeof import("@/server/library/backup").buildBackup;
    const run = Date.now().toString(36);
    const owner = `backup-owner-${run}`;
    const other = `backup-other-${run}`;

    before(async () => {
      ({ db } = await import("@/server/db"));
      ({ buildBackup: build } = await import("@/server/library/backup"));
      for (const id of [owner, other]) {
        await db.user.create({
          data: { id, email: `${id}@test.local`, name: id },
        });
        const group = await db.group.create({
          data: { userId: id, name: `Group of ${id}`, shareToken: `t-${id}` },
        });
        await db.libraryItem.create({
          data: {
            userId: id,
            type: "SERIES",
            title: `Show of ${id}`,
            notes: "A note",
            posterUrl: "/api/posters/mine",
            memberships: { create: { groupId: group.id } },
            entries: {
              create: [
                {
                  number: 1,
                  season: 1,
                  watched: true,
                  watchedAt: new Date("2026-01-02T03:04:05Z"),
                },
                { number: 2, season: 1, isShort: false },
              ],
            },
          },
        });
      }
    });

    after(async () => {
      await db.user.deleteMany({ where: { id: { in: [owner, other] } } });
      await db.$disconnect();
    });

    test("holds the owner's titles, progress and groups only", async () => {
      const backup = await build(owner);
      assert.deepEqual(
        backup.titles.map((title) => title.name),
        [`Show of ${owner}`],
      );
      assert.deepEqual(
        backup.groups.map((group) => group.name),
        [`Group of ${owner}`],
      );
      const [title] = backup.titles;
      assert.deepEqual(title.groups, [backup.groups[0].id]);
      assert.equal(title.notes, "A note");
      const [first, second] = [...title.entries].sort(
        (a, b) => a.number! - b.number!,
      );
      assert.equal(first.watched, true);
      assert.equal(first.watchedAt, "2026-01-02T03:04:05.000Z");
      assert.equal(second.watched, undefined);
      assert.equal(second.isShort, false);
      assert.ok(!JSON.stringify(backup).includes(other));
    });

    test("leaves out share links and uploaded posters", async () => {
      const text = JSON.stringify(await build(owner));
      assert.ok(!text.includes(`t-${owner}`));
      assert.ok(!text.includes("/api/posters/"));
      assert.ok(!text.includes("@test.local"));
    });
  },
);

describe("restoring a backup", { skip: !local && "no local database" }, () => {
  let db: typeof import("@/server/db").db;
  let build: typeof import("@/server/library/backup").buildBackup;
  let read: typeof import("@/server/library/readBackup").readBackup;
  let restore: typeof import("@/server/library/restore").restoreBackup;
  let preview: typeof import("@/server/library/restore").previewRestore;
  let load: typeof import("@/server/library/load").loadLibrary;
  const run = `r${Date.now().toString(36)}`;
  const from = `from-${run}`;
  const to = `to-${run}`;
  const externalId = `tv:8${String(Date.now()).slice(-9)}`;
  let titleId: string;
  let parts: string[];

  const newUser = (id: string) =>
    db.user.create({ data: { id, email: `${id}@test.local`, name: id } });
  const file = async () => read(JSON.parse(JSON.stringify(await build(from))));
  const watched = async (userId: string, title: string) =>
    (await load(userId)).items
      .find((item) => item.title === title)!
      .entries.filter((entry) => entry.watched)
      .map((entry) => entry.title);

  before(async () => {
    ({ db } = await import("@/server/db"));
    ({ buildBackup: build } = await import("@/server/library/backup"));
    ({ readBackup: read } = await import("@/server/library/readBackup"));
    ({ restoreBackup: restore, previewRestore: preview } =
      await import("@/server/library/restore"));
    ({ loadLibrary: load } = await import("@/server/library/load"));
    const { storeCatalog } = await import("@/server/search/catalog");
    // Stored as if just fetched, so no source is called.
    titleId = (
      await storeCatalog({
        source: "TMDB",
        externalId,
        type: "series",
        title: "Listed Show",
        entries: [1, 2, 3].map((number) => ({
          externalId: `e${number}`,
          title: `Part ${number}`,
          season: 1,
          number,
        })),
      })
    ).id;
    parts = (
      await db.catalogEntry.findMany({
        where: { titleId },
        orderBy: { sortKey: "asc" },
      })
    ).map((entry) => entry.id);
    await newUser(from);
    await newUser(to);
    const group = await db.group.create({
      data: { userId: from, name: "Favourites" },
    });
    await db.libraryItem.create({
      data: {
        userId: from,
        catalogTitleId: titleId,
        notes: "From the file",
        memberships: { create: { groupId: group.id } },
        entries: {
          create: [parts[0], parts[1]].map((catalogEntryId) => ({
            catalogEntryId,
            watched: true,
          })),
        },
      },
    });
    await db.libraryItem.create({
      data: {
        userId: from,
        type: "SERIES",
        title: "Typed Show",
        entries: {
          create: [1, 2].map((number) => ({
            number,
            sortKey: number * 1000,
            watched: number === 1,
          })),
        },
      },
    });
  });

  after(async () => {
    await db.user.deleteMany({ where: { id: { in: [from, to] } } });
    await db.catalogTitle.deleteMany({ where: { id: titleId } });
    await db.$disconnect();
  });

  test("adds what is missing and unticks nothing", async () => {
    // Already has the listed show, with a different part ticked.
    await db.libraryItem.create({
      data: {
        userId: to,
        catalogTitleId: titleId,
        notes: "Mine",
        entries: { create: { catalogEntryId: parts[2], watched: true } },
      },
    });
    const backup = await file();
    assert.deepEqual(await preview(to, backup), {
      newTitles: 1,
      existingTitles: 1,
      updates: 1,
      newGroups: 1,
      watched: 3,
    });
    assert.deepEqual(await restore(to, backup), {
      added: 1,
      updated: 1,
      failed: [],
    });
    assert.deepEqual(await watched(to, "Listed Show"), [
      "Part 1",
      "Part 2",
      "Part 3",
    ]);
    assert.equal((await watched(to, "Typed Show")).length, 1);
    const library = await load(to);
    const listed = library.items.find((item) => item.title === "Listed Show")!;
    assert.equal(listed.notes, "Mine");
    assert.deepEqual(Object.values(library.groups), ["Favourites"]);
    assert.deepEqual(listed.groupIds, Object.keys(library.groups));
  });

  test("a second time changes nothing", async () => {
    const before = await load(to);
    // And the preview says so, so no restore is offered.
    const { newTitles, updates, newGroups } = await preview(to, await file());
    assert.deepEqual([newTitles, updates, newGroups], [0, 0, 0]);
    assert.deepEqual(await restore(to, await file()), {
      added: 0,
      updated: 0,
      failed: [],
    });
    const after = await load(to);
    assert.deepEqual(after.items, before.items);
    assert.deepEqual(after.groups, before.groups);
  });

  test("refuses a file that isn't a backup", async () => {
    const good = await file();
    assert.throws(() => read({ app: "other" }));
    assert.throws(() =>
      read({
        ...good,
        titles: [
          {
            ...good.titles[0],
            from: { source: "TMDB", externalId: "../x", type: "SERIES" },
          },
        ],
      }),
    );
    // A picture from somewhere else is left behind.
    const [title] = read({
      ...good,
      titles: [{ ...good.titles[0], posterUrl: "https://evil.example/x.jpg" }],
    }).titles;
    assert.equal(title.posterUrl, undefined);
  });
});
