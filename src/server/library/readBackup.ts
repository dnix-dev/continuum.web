// A backup file comes from the user's computer and may have been edited, so
// nothing in it is trusted until it has been through here.
import {
  BACKUP_VERSION,
  MAX_TITLES,
  type Backup,
  type BackupEntry,
  type BackupTitle,
} from "@/lib/backup";
import { MAX_ENTRIES } from "@/lib/customMedia";
import { cleanUrl, SERVICE_KEYS } from "@/lib/sources";
import { parseResultId } from "@/server/search";
import { safeImage } from "@/server/search/http";

export class BadBackup extends Error {}

type Data = Record<string, unknown>;

function check(condition: unknown, what: string): asserts condition {
  if (!condition) throw new BadBackup(what);
}

function object(value: unknown): Data {
  check(value && typeof value === "object" && !Array.isArray(value), "object");
  return value as Data;
}

function list<T>(value: unknown, max: number, read: (v: unknown) => T): T[] {
  check(Array.isArray(value) && value.length <= max, "list");
  return value.map(read);
}

const optional = <T>(value: unknown, read: (v: unknown) => T) =>
  value === undefined || value === null ? undefined : read(value);

const text = (max: number) => (value: unknown) => {
  check(typeof value === "string" && value.length <= max, "text");
  return value as string;
};

const name = (max: number) => (value: unknown) => {
  const trimmed = text(max)(value).trim();
  check(trimmed, "name");
  return trimmed;
};

const between =
  (min: number, max: number, wholeOnly = true) =>
  (value: unknown) => {
    check(
      typeof value === "number" &&
        value >= min &&
        value <= max &&
        (!wholeOnly || Number.isInteger(value)),
      "number",
    );
    return value as number;
  };

const flag = (value: unknown) => {
  check(typeof value === "boolean", "yes or no");
  return value as boolean;
};

const date = (value: unknown) => {
  check(typeof value === "string" && !Number.isNaN(Date.parse(value)), "date");
  return new Date(value as string).toISOString();
};

const oneOf = (values: string[]) => (value: unknown) => {
  check(typeof value === "string" && values.includes(value), "choice");
  return value as string;
};

const TYPES = [
  "SERIES",
  "MOVIE",
  "COLLECTION",
  "ANIME",
  "MANGA",
  "MANHWA",
  "MANHUA",
  "NOVEL",
  "CUSTOM",
];
const entryNumber = between(0, 99999, false);

function entry(value: unknown): BackupEntry {
  const data = object(value);
  return {
    from: optional(data.from, (v) => {
      const from = object(v);
      return {
        externalId: optional(from.externalId, text(100)),
        season: optional(from.season, between(0, 10_000)),
        number: optional(from.number, entryNumber),
      };
    }),
    watched: optional(data.watched, flag),
    skipped: optional(data.skipped, flag),
    watchedAt: optional(data.watchedAt, date),
    hidden: optional(data.hidden, flag),
    keepSeparate: optional(data.keepSeparate, flag),
    title: optional(data.title, text(160)),
    sortKey: optional(data.sortKey, between(-1e12, 1e12, false)),
    isShort: optional(data.isShort, flag),
    isSpecial: optional(data.isSpecial, flag),
    tmdbId: optional(data.tmdbId, between(1, 2_147_483_647)),
    runtime: optional(data.runtime, between(0, 10_000)),
    positionMinutes: optional(data.positionMinutes, between(0, 10_000)),
    positionAt: optional(data.positionAt, date),
    note: optional(data.note, text(1000)),
    tag: optional(data.tag, text(40)),
    // A link that isn't a safe address is left behind.
    linkName: optional(data.linkName, text(60)),
    linkUrl: optional(data.linkUrl, (v) => cleanUrl(text(500)(v))),
    season: optional(data.season, between(0, 10_000)),
    number: optional(data.number, entryNumber),
    releaseYear: optional(data.releaseYear, between(0, 3000)),
    releaseDate: optional(data.releaseDate, date),
    addedAt: optional(data.addedAt, date),
  };
}

function title(value: unknown): BackupTitle {
  const data = object(value);
  const from = optional(data.from, (v) => {
    const source = object(v);
    const result = {
      source: text(20)(source.source),
      externalId: text(60)(source.externalId),
      type: oneOf(TYPES)(source.type),
    };
    // Only ids a search could have given are ever asked of a source.
    try {
      parseResultId(`${result.source.toLowerCase()}:${result.externalId}`);
    } catch {
      throw new BadBackup("source");
    }
    return result;
  });
  const link = optional(data.sourceUrl, text(500));
  const own = optional(data.linkUrl, text(500));
  const poster = optional(data.posterUrl, text(500));
  return {
    name: name(200)(data.name),
    from,
    type: optional(data.type, oneOf(TYPES)),
    title: optional(data.title, name(120)),
    year: optional(data.year, between(0, 3000)),
    customType: optional(data.customType, name(30)),
    groups: optional(data.groups, (v) => list(v, 200, text(80))),
    tag: optional(data.tag, text(40)),
    notes: optional(data.notes, text(1000)),
    rating: optional(data.rating, between(0, 100)),
    newestFirst: optional(data.newestFirst, flag),
    suggestionDismissed: optional(data.suggestionDismissed, flag),
    skipped: optional(data.skipped, flag),
    sourceKey: optional(data.sourceKey, oneOf(["other", ...SERVICE_KEYS])),
    sourceName: optional(data.sourceName, text(60)),
    // A link or picture that isn't a safe address is left behind.
    sourceUrl: link ? cleanUrl(link) : undefined,
    linkName: optional(data.linkName, text(60)),
    linkUrl: own ? cleanUrl(own) : undefined,
    posterUrl: poster ? safeImage(poster) : undefined,
    chapterLimit: optional(data.chapterLimit, between(0, 100_000)),
    chapterLimitOf: optional(data.chapterLimitOf, between(0, 100_000)),
    progressAt: optional(data.progressAt, date),
    pinnedAt: optional(data.pinnedAt, date),
    entriesAddedAt: optional(data.entriesAddedAt, date),
    createdAt: date(data.createdAt),
    updatedAt: date(data.updatedAt),
    entries: list(data.entries, MAX_ENTRIES, entry),
  };
}

export function readBackup(value: unknown): Backup {
  const data = object(value);
  check(data.app === "continuum", "not a Continuum backup");
  check(data.version === BACKUP_VERSION, "version");
  return {
    app: "continuum",
    version: BACKUP_VERSION,
    exportedAt: date(data.exportedAt),
    customTypes: list(data.customTypes, 200, (v) => {
      const type = object(v);
      return {
        name: name(30)(type.name),
        action: oneOf(["WATCH", "READ", "LISTEN", "COMPLETE"])(type.action),
        unit: name(20)(type.unit),
      };
    }),
    groups: list(data.groups, 500, (v) => {
      const group = object(v);
      return { id: text(80)(group.id), name: name(120)(group.name) };
    }),
    titles: list(data.titles, MAX_TITLES, title),
  };
}
