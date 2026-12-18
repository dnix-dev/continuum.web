// The shape of a backup file: what one person has done, and enough about each
// title to find it again.

export const BACKUP_VERSION = 1;

/** One row of what the user did or typed in. Empty values are left out. */
export interface BackupEntry {
  /** The source entry the row lies over; none for entries the user added. */
  from?: { externalId?: string; season?: number; number?: number };
  watched?: boolean;
  watchedAt?: string;
  skipped?: boolean;
  hidden?: boolean;
  keepSeparate?: boolean;
  title?: string;
  sortKey?: number;
  isShort?: boolean;
  isSpecial?: boolean;
  tmdbId?: number;
  runtime?: number;
  positionMinutes?: number;
  positionAt?: string;
  note?: string;
  tag?: string;
  linkName?: string;
  linkUrl?: string;
  season?: number;
  number?: number;
  releaseYear?: number;
  releaseDate?: string;
  addedAt?: string;
}

export interface BackupTitle {
  /** To read the file by; a title from search also has `from`. */
  name: string;
  /** Where it came from in search; none for titles added by hand. */
  from?: { source: string; externalId: string; type: string };
  // Set only where the user's own value stands in for the source's.
  type?: string;
  title?: string;
  year?: number;
  customType?: string;
  /** Ids from `groups`. */
  groups?: string[];
  tag?: string;
  notes?: string;
  rating?: number;
  newestFirst?: boolean;
  suggestionDismissed?: boolean;
  skipped?: boolean;
  sourceKey?: string;
  sourceName?: string;
  sourceUrl?: string;
  linkName?: string;
  linkUrl?: string;
  chapterLimit?: number;
  chapterLimitOf?: number;
  /** An online poster the user chose; uploads are not in the file. */
  posterUrl?: string;
  progressAt?: string;
  pinnedAt?: string;
  entriesAddedAt?: string;
  createdAt: string;
  updatedAt: string;
  entries: BackupEntry[];
}

export interface Backup {
  app: "continuum";
  version: number;
  exportedAt: string;
  customTypes: { name: string; action: string; unit: string }[];
  groups: { id: string; name: string }[];
  titles: BackupTitle[];
}

/**
 * Named by date and time, so two in a day don't collide. `offset` is the
 * reader's, in minutes as `getTimezoneOffset` gives it; without it, UTC.
 */
export function backupName(at: Date, offset = 0) {
  // No time zone is further than 14 hours from UTC.
  const safe = Number.isInteger(offset) && Math.abs(offset) <= 840 ? offset : 0;
  const local = new Date(at.getTime() - safe * 60_000).toISOString();
  const time = local.slice(11, 19).replaceAll(":", "");
  return `continuum-backup-${local.slice(0, 10)}-${time}.json`;
}

/** The most titles one file may hold. */
export const MAX_TITLES = 2000;
/** The most a file may weigh as sent (packed), and once unpacked. */
export const MAX_PACKED = 4 * 1024 * 1024;
export const MAX_UNPACKED = 40 * 1024 * 1024;

/** What restoring a file would add, shown before the user confirms. */
export interface RestorePreview {
  newTitles: number;
  existingTitles: number;
  /** Of those, the ones that would gain something. */
  updates: number;
  newGroups: number;
  /** Ticked episodes, chapters and films in the file. */
  watched: number;
}

export interface RestoreResult {
  added: number;
  updated: number;
  /** Names of titles that couldn't be fetched from their source. */
  failed: string[];
}

export type RestoreAnswer =
  | { ok: true; preview?: RestorePreview; result?: RestoreResult }
  | {
      ok: false;
      reason:
        | "invalid"
        | "too-big"
        | "limited"
        | "failed"
        /** Google Drive has no backup yet. */
        | "no-copy"
        /** Google no longer lets the app use Drive. */
        | "reconnect";
    };
