// Keeps the shared catalog in step with the sources.
import type { MediaType as DbType } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { SPACING } from "@/server/library/rows";
import { fetchCatalog, parseResultId } from "./index";
import type { CatalogData, CatalogEntryData, SourceName } from "./types";

const DAY_MS = 86_400_000;
const FRESH_DAYS = 1; // reuse without asking the source again
const REFRESH_DAYS = 3; // look for new episodes after this
const DROP_DAYS = 150; // unused copies go well within TMDB's 6 months
const PER_VISIT = 3;
const DAILY_AGE_DAYS = 30; // the daily job leaves newer ones alone
const REFRESHED: SourceName[] = ["TMDB", "TVMAZE", "MANGAUPDATES"];

const entryFields = (entry: CatalogEntryData, index: number) => ({
  title: entry.title,
  season: entry.season ?? null,
  number: entry.number ?? null,
  releaseDate: entry.releaseDate ? new Date(entry.releaseDate) : null,
  // Left alone when not known, so a failed request loses nothing.
  isShort: entry.isShort,
  runtime: entry.runtime,
  sortKey: (index + 1) * SPACING,
});

/** Writes a source's current version over the stored one. */
export async function storeCatalog(data: CatalogData) {
  const key = {
    source: data.source,
    externalId: data.externalId,
    type: data.type.toUpperCase() as DbType,
  };
  const details = {
    title: data.title,
    year: data.year ?? null,
    posterUrl: data.posterUrl ?? null,
    fetchedAt: new Date(),
  };

  return db.$transaction(
    async (tx) => {
      const title = await tx.catalogTitle.upsert({
        where: { source_externalId_type: key },
        create: { ...key, ...details },
        update: details,
      });
      const stored = new Map(
        (await tx.catalogEntry.findMany({ where: { titleId: title.id } })).map(
          (row) => [row.externalId, row],
        ),
      );

      const added = [];
      for (const [index, entry] of data.entries.entries()) {
        const fields = entryFields(entry, index);
        const row = stored.get(entry.externalId);
        stored.delete(entry.externalId);
        if (!row) {
          added.push({
            ...fields,
            titleId: title.id,
            externalId: entry.externalId,
          });
        } else if (
          row.removedAt ||
          row.title !== fields.title ||
          (fields.isShort !== undefined && row.isShort !== fields.isShort) ||
          (fields.runtime !== undefined && row.runtime !== fields.runtime) ||
          row.sortKey !== fields.sortKey ||
          row.season !== fields.season ||
          Number(row.number ?? -1) !== (fields.number ?? -1) ||
          row.releaseDate?.getTime() !== fields.releaseDate?.getTime()
        ) {
          await tx.catalogEntry.update({
            where: { id: row.id },
            data: { ...fields, removedAt: null },
          });
        }
      }
      if (added.length) {
        await tx.catalogEntry.createMany({
          data: added,
          skipDuplicates: true,
        });
      }
      // Kept, not deleted, so users who ticked them keep their history.
      // Chapter lists only grow: the source's count is an estimate, and a
      // lower one shouldn't take chapters away.
      const gone =
        data.source === "MANGAUPDATES"
          ? []
          : [...stored.values()].filter((row) => !row.removedAt);
      if (gone.length) {
        await tx.catalogEntry.updateMany({
          where: { id: { in: gone.map((row) => row.id) } },
          data: { removedAt: new Date() },
        });
      }
      return title;
    },
    { timeout: 60_000 },
  );
}

/** The catalog title for a search result, fetched if we don't have it. */
export async function catalogForResult(resultId: string) {
  const { source, externalId } = parseResultId(resultId);
  const stored = await db.catalogTitle.findFirst({
    where: { source, externalId },
  });
  if (stored && Date.now() - stored.fetchedAt.getTime() < FRESH_DAYS * DAY_MS) {
    return stored;
  }
  try {
    return await storeCatalog(await fetchCatalog(source, externalId));
  } catch (error) {
    // The source can't be reached, or no longer knows it: an older copy is
    // still right for adding, so one title doesn't sink what asked for it.
    if (stored) {
      console.error("Catalog refresh failed, using the stored copy:", error);
      return stored;
    }
    throw error;
  }
}

/**
 * For the daily job: brings up the oldest copies in anyone's library, so those
 * of people who don't come back stay within TMDB's six months.
 */
export async function refreshOldest(limit: number, now = Date.now()) {
  const stale = await db.catalogTitle.findMany({
    where: {
      source: { in: REFRESHED },
      fetchedAt: { lt: new Date(now - DAILY_AGE_DAYS * DAY_MS) },
      items: { some: {} },
    },
    orderBy: { fetchedAt: "asc" },
    take: limit,
  });
  return refresh(stale);
}

/** One at a time; one that fails is left as it was and tried again. */
async function refresh(titles: { source: string; externalId: string }[]) {
  let done = 0;
  for (const title of titles) {
    try {
      await storeCatalog(
        await fetchCatalog(title.source as SourceName, title.externalId),
      );
      done++;
    } catch (error) {
      console.error("Catalog refresh failed:", (error as Error).message);
    }
  }
  return { tried: titles.length, done };
}

/** Run after a page is sent: brings a few of this user's stale titles up. */
export async function refreshStale(userId: string) {
  const stale = await db.catalogTitle.findMany({
    where: {
      source: { in: REFRESHED },
      fetchedAt: { lt: new Date(Date.now() - REFRESH_DAYS * DAY_MS) },
      items: { some: { userId } },
    },
    orderBy: { fetchedAt: "asc" },
    take: PER_VISIT,
  });
  await refresh(stale);
  await dropUnused();
}

/** Copies nobody has in their library go before they are too old to keep. */
export async function dropUnused() {
  const { count } = await db.catalogTitle.deleteMany({
    where: {
      source: { in: REFRESHED },
      fetchedAt: { lt: new Date(Date.now() - DROP_DAYS * DAY_MS) },
      items: { none: {} },
    },
  });
  return count;
}
