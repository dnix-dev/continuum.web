// Turns database rows into the entries the app shows (docs/backend-schema.md).
import type { CatalogEntry, UserEntry } from "@/generated/prisma/client";
import { defaultEntryTitle, entryNoun } from "@/lib/customMedia";
import { isMovieType } from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";

export const SPACING = 1000;

export interface EntryRow {
  /** The catalog entry's id, or the user's own row's id. */
  id: string;
  key: number;
  entry: Entry;
  catalog?: CatalogEntry;
  user?: UserEntry;
}

const toNumber = (value: { toString(): string } | null | undefined) =>
  value == null ? undefined : Number(value.toString());

function releaseOf(date?: Date | null, year?: number | null) {
  if (date) return date.toISOString().slice(0, 10);
  return year ? String(year) : undefined;
}

function toEntry(
  type: MediaType,
  id: string,
  catalog?: CatalogEntry,
  user?: UserEntry,
): Entry {
  const season = catalog?.season ?? user?.season ?? undefined;
  const number = toNumber(catalog?.number ?? user?.number);
  return {
    id,
    title:
      user?.title ?? catalog?.title ?? defaultEntryTitle(type, number ?? 1),
    season,
    number,
    releaseDate: releaseOf(
      catalog?.releaseDate ?? user?.releaseDate,
      catalog?.releaseYear ?? user?.releaseYear,
    ),
    isShort: user?.isShort ?? catalog?.isShort ?? undefined,
    isSpecial: user?.isSpecial ?? undefined,
    // A film list's catalog entries come from TMDB, one film each.
    tmdbId: isMovieType(type)
      ? (user?.tmdbId ?? (Number(catalog?.externalId) || undefined))
      : undefined,
    runtime: user?.runtime ?? catalog?.runtime ?? undefined,
    position: user?.positionMinutes ?? undefined,
    positionAt: user?.positionAt?.toISOString(),
    note: user?.note ?? undefined,
    tag: user?.tag ?? undefined,
    link: user?.linkUrl
      ? { name: user.linkName ?? undefined, url: user.linkUrl }
      : undefined,
    addedAt: user?.addedAt?.toISOString(),
    fromSource: catalog ? true : undefined,
    watched: user?.watched ?? false,
    skipped: user?.skipped || undefined,
    watchedAt: user?.watchedAt?.toISOString(),
  };
}

/**
 * Lays the user's rows over the catalog's, drops what they deleted, adds their
 * own entries, and orders by their key where set.
 */
export function mergeRows(
  type: MediaType,
  catalog: CatalogEntry[],
  own: UserEntry[],
  /** A chapter total the user set below the source's. */
  trim?: { limit: number; of: number },
): EntryRow[] {
  const overlay = new Map(
    own
      .filter((row) => row.catalogEntryId)
      .map((row) => [row.catalogEntryId, row]),
  );
  // A chapter the user added that the source now lists too: theirs stands,
  // with its ticks.
  const chapters = entryNoun(type) === "chapter";
  const mine = new Set(
    chapters
      ? own
          .filter((row) => !row.catalogEntryId && !row.hidden)
          .map((row) => toNumber(row.number))
      : [],
  );
  // The trim holds until the source goes past what it said at the time.
  const trimmed =
    trim && catalog.every((c) => (toNumber(c.number) ?? 0) <= trim.of);
  const listed = catalog.flatMap((source) => {
    const user = overlay.get(source.id);
    const number = toNumber(source.number);
    if (user?.hidden || (source.removedAt && !user)) return [];
    if (!user && mine.has(number)) return [];
    if (!user && trimmed && (number ?? 0) > trim.limit) return [];
    return [
      {
        id: source.id,
        key: user?.sortKey ?? source.sortKey,
        entry: toEntry(type, source.id, source, user),
        catalog: source,
        user,
      },
    ];
  });
  const added = own
    .filter((row) => !row.catalogEntryId && !row.hidden)
    .map((user) => ({
      id: user.id,
      key: user.sortKey ?? 0,
      entry: toEntry(type, user.id, undefined, user),
      user,
    }));
  return [...listed, ...added].sort(
    (a, b) => a.key - b.key || a.id.localeCompare(b.id),
  );
}
