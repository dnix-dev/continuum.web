// Saving changes to the entries of one title.
import {
  defaultEntryTitle,
  insertByNumber,
  insertByYear,
  MAX_ENTRIES,
} from "@/lib/customMedia";
import { canStop, isMovieType } from "@/lib/entries";
import type { LibraryOp } from "@/lib/libraryOps";
import type { Entry } from "@/types/media";
import {
  findRow,
  keyAt,
  NotAllowed,
  ownItem,
  touch,
  writeRow,
  type Tx,
} from "./context";
import { rowsOf, typeOf } from "./load";

type EntryOpType =
  | "setWatched"
  | "addEntry"
  | "addMovie"
  | "moveEntry"
  | "renameEntry"
  | "setShort"
  | "setPosition"
  | "setEntryNote"
  | "setEntryTag"
  | "setEntryLink"
  | "removeEntry"
  | "restoreEntry"
  | "restoreHidden"
  | "liftChapterLimit";
export type EntryOp = Extract<LibraryOp, { type: EntryOpType }>;

const yearOf = (date?: string) => (date ? Number(date.slice(0, 4)) : null);

export async function applyEntryOp(tx: Tx, userId: string, op: EntryOp) {
  const item = await ownItem(tx, userId, op.itemId);
  const rows = rowsOf(item);
  const type = typeOf(item);
  const entries = rows.map((row) => row.entry);

  const room = () => {
    if (rows.length >= MAX_ENTRIES) throw new NotAllowed("too many entries");
  };

  switch (op.type) {
    case "setWatched": {
      // Group by value, so marking hundreds takes a few queries.
      const updates = new Map<string, { ids: string[]; data: object }>();
      const creates = [];
      for (const state of op.entries) {
        const row = findRow(rows, state.id);
        const data = {
          watched: state.watched,
          skipped: !state.watched && Boolean(state.skipped),
          watchedAt: state.watchedAt ? new Date(state.watchedAt) : null,
          // Finishing clears the stopping point; Undo sends it back.
          positionMinutes: state.watched ? null : state.position,
          positionAt: state.watched
            ? null
            : state.positionAt && new Date(state.positionAt),
        };
        if (row.user) {
          const key = JSON.stringify(data);
          const group = updates.get(key) ?? { ids: [], data };
          group.ids.push(row.user.id);
          updates.set(key, group);
        } else {
          creates.push({
            itemId: item.id,
            catalogEntryId: row.catalog!.id,
            season: row.catalog!.season,
            number: row.catalog!.number,
            ...data,
          });
        }
      }
      for (const { ids, data } of updates.values()) {
        await tx.userEntry.updateMany({ where: { id: { in: ids } }, data });
      }
      if (creates.length) await tx.userEntry.createMany({ data: creates });
      await tx.libraryItem.update({
        where: { id: item.id },
        data: { progressAt: op.progressAt ? new Date(op.progressAt) : null },
      });
      break;
    }

    case "addEntry": {
      room();
      if (
        entries.some((e) => e.season === op.season && e.number === op.number)
      ) {
        throw new NotAllowed("that number exists");
      }
      const added: Entry = {
        id: op.entryId,
        title: op.title || defaultEntryTitle(type, op.number),
        season: op.season,
        number: op.number,
        watched: false,
      };
      const index = insertByNumber(entries, added).indexOf(added);
      await tx.userEntry.create({
        data: {
          id: added.id,
          itemId: item.id,
          title: added.title,
          season: added.season,
          number: added.number,
          sortKey: await keyAt(tx, item.id, rows, index),
        },
      });
      break;
    }

    case "addMovie": {
      if (!isMovieType(type)) throw new NotAllowed("not a movie list");
      room();
      const added: Entry = {
        id: op.entryId,
        title: op.title,
        releaseDate: op.date ?? op.year,
        number: rows.length + 1,
        watched: false,
      };
      const index = insertByYear(entries, added).indexOf(added);
      // Adding a film that was removed replaces its hidden row.
      if (op.tmdbId) {
        await tx.userEntry.deleteMany({
          where: {
            itemId: item.id,
            hidden: true,
            catalogEntryId: null,
            tmdbId: op.tmdbId,
          },
        });
      }
      await tx.userEntry.create({
        data: {
          id: added.id,
          itemId: item.id,
          title: added.title,
          number: added.number,
          releaseYear: yearOf(op.date ?? op.year),
          releaseDate: op.date ? new Date(op.date) : null,
          // A film from the source's list has no added date, so it reads as
          // one that was there from the start.
          addedAt: op.fromSource ? null : new Date(),
          isShort: op.isShort,
          isSpecial: op.isSpecial,
          tmdbId: op.tmdbId,
          runtime: op.runtime,
          sortKey: await keyAt(tx, item.id, rows, index),
        },
      });
      // A movie with a second release becomes a collection, for this user. The
      // time is kept so the collection shows under "Newly added".
      await tx.libraryItem.update({
        where: { id: item.id },
        data: { type: "COLLECTION", entriesAddedAt: new Date() },
      });
      break;
    }

    case "moveEntry": {
      const moving = findRow(rows, op.entryId);
      const to = rows.indexOf(findRow(rows, op.targetId));
      const others = rows.filter((row) => row !== moving);
      const sortKey = await keyAt(tx, item.id, others, to);
      // Re-read: renumbering may have just created this entry's row.
      const fresh = findRow(
        rowsOf(await ownItem(tx, userId, item.id)),
        op.entryId,
      );
      await writeRow(tx, item.id, fresh, { sortKey });
      break;
    }

    case "renameEntry":
      await writeRow(tx, item.id, findRow(rows, op.entryId), {
        title: op.title,
      });
      break;

    case "setShort":
      if (!isMovieType(type)) throw new NotAllowed("not a movie list");
      await writeRow(tx, item.id, findRow(rows, op.entryId), {
        isShort: op.isShort,
        // Choosing movie or short says it is no longer a special.
        isSpecial: false,
      });
      break;

    case "setPosition": {
      if (!canStop(type)) throw new NotAllowed("not something watched");
      const row = findRow(rows, op.entryId);
      const { runtime, watched } = row.entry;
      if (watched) throw new NotAllowed("already watched");
      if (op.position && runtime && op.position > runtime) {
        throw new NotAllowed("past the end");
      }
      await writeRow(tx, item.id, row, {
        positionMinutes: op.position,
        positionAt: op.position ? new Date() : null,
      });
      break;
    }

    case "setEntryNote":
      if (!isMovieType(type)) throw new NotAllowed("not a movie list");
      await writeRow(tx, item.id, findRow(rows, op.entryId), {
        note: op.note || null,
      });
      break;

    case "setEntryLink":
      if (!isMovieType(type)) throw new NotAllowed("not a movie list");
      await writeRow(tx, item.id, findRow(rows, op.entryId), {
        linkName: op.link?.name ?? null,
        linkUrl: op.link?.url ?? null,
      });
      break;

    case "setEntryTag":
      // A collection's films are tagged; other titles are tagged as a whole.
      if (type !== "collection") throw new NotAllowed("not a collection");
      await writeRow(tx, item.id, findRow(rows, op.entryId), {
        tag: op.tag || null,
      });
      break;

    case "removeEntry": {
      const row = findRow(rows, op.entryId);
      if (rows.length <= 1) throw new NotAllowed("the last entry stays");
      // Catalog entries are hidden; the user's own are really deleted.
      if (row.catalog) {
        await writeRow(tx, item.id, row, { hidden: true });
      } else if (row.user?.tmdbId) {
        // A film from TMDB is kept as a hidden row, so a check can offer it back.
        await tx.userEntry.update({
          where: { id: row.user.id },
          data: { hidden: true },
        });
      } else {
        await tx.userEntry.delete({ where: { id: row.user!.id } });
      }
      break;
    }

    case "restoreHidden":
      // Only this title's own hidden rows, by the source entries they cover.
      await tx.userEntry.updateMany({
        where: {
          itemId: item.id,
          hidden: true,
          catalogEntryId: { in: op.entryIds },
        },
        data: { hidden: false },
      });
      break;

    case "liftChapterLimit":
      await tx.libraryItem.update({
        where: { id: item.id },
        data: { chapterLimit: null, chapterLimitOf: null },
      });
      break;

    case "restoreEntry": {
      const { entry, index } = op;
      const hidden = item.entries.find(
        (row) => row.hidden && row.catalogEntryId === entry.id,
      );
      if (hidden) {
        await tx.userEntry.update({
          where: { id: hidden.id },
          data: { hidden: false },
        });
        break;
      }
      room();
      await tx.userEntry.create({
        data: {
          id: entry.id,
          itemId: item.id,
          title: entry.title,
          season: entry.season,
          number: entry.number,
          releaseYear: yearOf(entry.releaseDate),
          isShort: entry.isShort,
          tmdbId: entry.tmdbId,
          runtime: entry.runtime,
          positionMinutes: entry.position,
          positionAt: entry.positionAt ? new Date(entry.positionAt) : null,
          note: entry.note,
          tag: entry.tag,
          linkName: entry.link?.name,
          linkUrl: entry.link?.url,
          watched: entry.watched,
          skipped: !entry.watched && Boolean(entry.skipped),
          watchedAt: entry.watchedAt ? new Date(entry.watchedAt) : null,
          sortKey: await keyAt(tx, item.id, rows, Math.min(index, rows.length)),
        },
      });
      break;
    }
  }

  await touch(tx, { id: item.id });
}
