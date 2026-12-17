// Works out which rows a backup adds to one title. It only ever adds: nothing
// is unticked, renamed, hidden or deleted on a title that was already there.
import type { BackupEntry } from "@/lib/backup";
import type { CatalogEntry, UserEntry } from "@/generated/prisma/client";

const toNumber = (value: { toString(): string } | null | undefined) =>
  value == null ? undefined : Number(value.toString());

const dateOf = (value?: string) => (value ? new Date(value) : undefined);

/** Everything a backup row says, as columns. */
function columns(row: BackupEntry) {
  return {
    watched: row.watched ?? false,
    watchedAt: dateOf(row.watchedAt),
    skipped: row.skipped ?? false,
    hidden: row.hidden ?? false,
    keepSeparate: row.keepSeparate ?? false,
    title: row.title,
    sortKey: row.sortKey,
    isShort: row.isShort,
    isSpecial: row.isSpecial,
    tmdbId: row.tmdbId,
    runtime: row.runtime,
    positionMinutes: row.positionMinutes,
    positionAt: dateOf(row.positionAt),
    note: row.note,
    tag: row.tag,
    linkName: row.linkName,
    linkUrl: row.linkUrl,
    season: row.season ?? row.from?.season,
    number: row.number ?? row.from?.number,
    releaseYear: row.releaseYear,
    releaseDate: dateOf(row.releaseDate),
    addedAt: dateOf(row.addedAt),
  };
}

export type NewRow = ReturnType<typeof columns> & { catalogEntryId?: string };
export type RowChange = Partial<
  Pick<
    UserEntry,
    | "watched"
    | "skipped"
    | "watchedAt"
    | "positionMinutes"
    | "positionAt"
    | "note"
    | "tag"
    | "linkName"
    | "linkUrl"
  >
>;

/** What the file knows that the row doesn't. */
function fill(row: UserEntry, from: BackupEntry): RowChange {
  const change: RowChange = {};
  if (from.watched && !row.watched) {
    change.watched = true;
    if (row.skipped) change.skipped = false;
    change.watchedAt = dateOf(from.watchedAt) ?? null;
    change.positionMinutes = null;
    change.positionAt = null;
  } else if (!row.watched && !row.positionMinutes && from.positionMinutes) {
    change.positionMinutes = from.positionMinutes;
    change.positionAt = dateOf(from.positionAt) ?? null;
  }
  if (from.skipped && !from.watched && !row.watched && !row.skipped) {
    change.skipped = true;
  }
  if (!row.note && from.note) change.note = from.note;
  if (!row.tag && from.tag) change.tag = from.tag;
  if (!row.linkUrl && from.linkUrl) {
    change.linkName = from.linkName ?? null;
    change.linkUrl = from.linkUrl;
  }
  return change;
}

export function planRows(
  backup: BackupEntry[],
  catalog: CatalogEntry[],
  own: UserEntry[],
  /** A title made by this restore takes the file's rows as they are. */
  isNew: boolean,
  /** Chapter lists, where a typed chapter and a listed one are the same. */
  chapters: boolean,
) {
  const byExternal = new Map(
    catalog.flatMap((e) => (e.externalId ? [[e.externalId, e]] : [])),
  );
  const place = (season?: number | null, number?: number) =>
    `${season ?? ""}/${number ?? ""}`;
  const byPlace = new Map(
    catalog.flatMap((e) =>
      e.number === null ? [] : [[place(e.season, toNumber(e.number)), e]],
    ),
  );
  const overlay = new Map(
    own.flatMap((row) =>
      row.catalogEntryId ? [[row.catalogEntryId, row]] : [],
    ),
  );
  const free = own.filter((row) => !row.catalogEntryId);
  const create: NewRow[] = [];
  const update: { id: string; data: RowChange }[] = [];

  /** The user's own row for this, not already matched to another. */
  const takeOwn = (match: (row: UserEntry) => boolean) => {
    const index = free.findIndex(match);
    return index < 0 ? undefined : free.splice(index, 1)[0];
  };
  const samePlace = (row: UserEntry, from: BackupEntry) => {
    const wanted = columns(from);
    return (
      place(row.season, toNumber(row.number)) ===
      place(wanted.season, wanted.number)
    );
  };
  const change = (row: UserEntry, from: BackupEntry) => {
    const data = fill(row, from);
    if (Object.keys(data).length) update.push({ id: row.id, data });
  };
  const used = new Set<string>();
  const overCatalog = (entry: CatalogEntry, from: BackupEntry) => {
    used.add(entry.id);
    const row = overlay.get(entry.id);
    if (row) return change(row, from);
    const data = columns(from);
    create.push({
      ...data,
      // Renaming, moving or removing a listed entry isn't "adding".
      ...(isNew
        ? {}
        : {
            hidden: false,
            keepSeparate: false,
            title: undefined,
            sortKey: undefined,
          }),
      season: entry.season ?? data.season,
      number: toNumber(entry.number) ?? data.number,
      releaseYear: entry.releaseYear ?? data.releaseYear,
      releaseDate: entry.releaseDate ?? data.releaseDate,
      catalogEntryId: entry.id,
    });
  };

  for (const from of backup) {
    if (from.from) {
      const { externalId, season, number } = from.from;
      const entry =
        (externalId ? byExternal.get(externalId) : undefined) ??
        (number === undefined ? undefined : byPlace.get(place(season, number)));
      if (entry && !used.has(entry.id)) {
        overCatalog(entry, from);
        continue;
      }
      // The source no longer lists it: what was done is kept as their own.
      const row = takeOwn((r) => samePlace(r, from));
      if (row) change(row, from);
      else if (from.watched || from.skipped || from.note) {
        create.push({ ...columns(from), hidden: false });
      }
      continue;
    }
    const row = takeOwn(
      (r) =>
        (from.tmdbId !== undefined && r.tmdbId === from.tmdbId) ||
        (samePlace(r, from) && (r.title ?? "") === (from.title ?? "")),
    );
    if (row) {
      change(row, from);
      continue;
    }
    // A typed chapter the source lists by now would hide the listed one and
    // its ticks, so it goes over that instead.
    const listed =
      chapters && from.number !== undefined
        ? byPlace.get(place(from.season, from.number))
        : undefined;
    if (listed && !used.has(listed.id)) overCatalog(listed, from);
    else create.push(columns(from));
  }
  return { create, update };
}
