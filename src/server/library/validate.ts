// Server actions can be called by anyone with any data, so nothing from the
// browser is trusted until it has been through here.
import { MAX_ENTRIES, type CustomMediaInput } from "@/lib/customMedia";
import { isEntryNumber } from "@/lib/entryNumber";
import type { LibraryOp, WatchedState } from "@/lib/libraryOps";
import { BUILT_IN } from "@/lib/mediaTypes";
import {
  cleanUrl,
  isEmptyLink,
  isEmptySource,
  NAME_MAX,
  SERVICE_KEYS,
  type ItemLink,
  type ItemSource,
} from "@/lib/sources";
import type { Entry, MediaType } from "@/types/media";

export class InvalidInput extends Error {}

const nonEmpty = <T>(list: T[], what: string) => {
  if (!list.length) throw new InvalidInput(what);
  return list;
};

type Data = Record<string, unknown>;

function check(condition: unknown, what: string): asserts condition {
  if (!condition) throw new InvalidInput(what);
}

function object(value: unknown): Data {
  check(value && typeof value === "object" && !Array.isArray(value), "object");
  return value as Data;
}

function id(value: unknown): string {
  check(typeof value === "string" && /^[\w:-]{1,80}$/.test(value), "id");
  return value;
}

/** What a shared group is; anything else is refused. */
function kind(value: unknown): "series" | "recommendations" {
  if (value === "series" || value === "recommendations") return value;
  throw new InvalidInput("say what kind of group this is");
}

/** How a series is ordered; anything else is refused. */
function seriesOrder(value: unknown): "release" | "timeline" | "custom" {
  if (value === "release" || value === "timeline" || value === "custom") {
    return value;
  }
  throw new InvalidInput("say how this series is ordered");
}

function text(value: unknown, max: number, what: string, min = 1): string {
  check(typeof value === "string", what);
  const trimmed = value.trim();
  check(trimmed.length >= min && trimmed.length <= max, what);
  return trimmed;
}

function whole(value: unknown, min: number, max: number, what: string) {
  check(Number.isInteger(value), what);
  const number = value as number;
  check(number >= min && number <= max, what);
  return number;
}

function flag(value: unknown): boolean {
  check(typeof value === "boolean", "yes or no");
  return value;
}

const optional = <T>(value: unknown, read: (v: unknown) => T) =>
  value === undefined || value === null ? undefined : read(value);

/** Absent stays absent; `null` or "" means "clear it". */
function clearable<T>(value: unknown, read: (v: unknown) => T) {
  if (value === undefined) return undefined;
  return value === null || value === "" ? null : read(value);
}

/** Where a title is watched or read: a known service, a name, a safe link. */
function source(value: unknown): ItemSource | null {
  const data = object(value);
  const key = optional(data.key, (v) => text(v, 30, "source", 0)) || undefined;
  check(
    key === undefined || key === "other" || SERVICE_KEYS.includes(key),
    "source",
  );
  const name =
    optional(data.name, (v) => text(v, NAME_MAX, "source", 0)) || undefined;
  const raw = optional(data.url, (v) => text(v, 500, "source", 0)) || undefined;
  const url = raw === undefined ? undefined : cleanUrl(raw);
  // A link that isn't a safe web address is refused, not dropped quietly.
  check(raw === undefined || url !== undefined, "source");
  const result = { key, name, url };
  return isEmptySource(result) ? null : result;
}

/** A link of its own: a name, and a safe web address. */
function link(value: unknown): ItemLink | null {
  const data = object(value);
  const name =
    optional(data.name, (v) => text(v, NAME_MAX, "link", 0)) || undefined;
  const raw = optional(data.url, (v) => text(v, 500, "link", 0)) || undefined;
  const url = raw === undefined ? undefined : cleanUrl(raw);
  // A link that isn't a safe web address is refused, not dropped quietly.
  check(raw === undefined || url !== undefined, "link");
  const result = { name, url };
  return isEmptyLink(result) ? null : result;
}

function list<T>(value: unknown, read: (v: unknown) => T, max = MAX_ENTRIES) {
  check(Array.isArray(value) && value.length <= max, "list");
  return value.map(read);
}

const entryNumber = (value: unknown) => {
  check(typeof value === "number" && isEntryNumber(value), "number");
  return value;
};
const year = (value: unknown) => whole(value, 1880, 2100, "year");

// The largest whole number the database column holds.
const tmdbId = (value: unknown) => whole(value, 1, 2_147_483_647, "film");

function timestamp(value: unknown): number {
  const latest = Date.now() + 86_400_000;
  check(typeof value === "number" && value >= 0 && value <= latest, "time");
  return value;
}

function isoDate(value: unknown): string {
  check(typeof value === "string" && !Number.isNaN(Date.parse(value)), "date");
  return value;
}

const minutes = (value: unknown) => whole(value, 1, 1000, "minutes");
const entryNote = (value: unknown) => text(value, 1000, "note", 0);

function watchedState(value: unknown): WatchedState {
  const data = object(value);
  return {
    id: id(data.id),
    watched: flag(data.watched),
    skipped: optional(data.skipped, flag),
    watchedAt: optional(data.watchedAt, isoDate),
    position: optional(data.position, minutes),
    positionAt: optional(data.positionAt, isoDate),
  };
}

function entry(value: unknown): Entry {
  const data = object(value);
  return {
    ...watchedState(data),
    title: text(data.title, 160, "entry title"),
    season: optional(data.season, (v) => whole(v, 1, 1000, "season")),
    number: optional(data.number, entryNumber),
    releaseDate: optional(data.releaseDate, isoDate),
    isShort: optional(data.isShort, flag),
    tmdbId: optional(data.tmdbId, tmdbId),
    runtime: optional(data.runtime, minutes),
    note: optional(data.note, entryNote),
  };
}

const CUSTOM_TYPE =
  /^custom:(watch|read|listen|complete):\p{L}[\p{L} -]{0,19}:.{1,30}$/u;

function mediaType(value: unknown): MediaType {
  check(typeof value === "string", "type");
  check(Object.hasOwn(BUILT_IN, value) || CUSTOM_TYPE.test(value), "type");
  return value as MediaType;
}

function customInput(value: unknown): CustomMediaInput {
  const data = object(value);
  const fromZero = optional(data.fromZero, flag);
  // With a number 0 there is one more entry than the last number.
  const extra = fromZero ? 1 : 0;
  const count = whole(data.count, 1 - extra, MAX_ENTRIES - extra, "count");
  return {
    title: text(data.title, 120, "title"),
    type: mediaType(data.type),
    year: optional(data.year, year),
    count,
    fromZero,
    done: whole(data.done, 0, count + extra, "done"),
    notes: optional(data.notes, (v) => text(v, 1000, "notes", 0)) || undefined,
    tag: optional(data.tag, (v) => text(v, 40, "tag", 0)) || undefined,
  };
}

export function parseOp(value: unknown): LibraryOp {
  const data = object(value);
  const itemId = () => id(data.itemId);
  const entryId = () => id(data.entryId);
  const itemIds = () => list(data.itemIds, id, 500);

  switch (data.type) {
    case "addFromSearch":
      return {
        type: data.type,
        itemId: itemId(),
        resultId: id(data.resultId),
        chapters: optional(data.chapters, (v) =>
          whole(v, 1, MAX_ENTRIES, "chapters"),
        ),
        read: optional(data.read, (v) => whole(v, 1, MAX_ENTRIES, "read")),
      };
    case "addCustom":
      return {
        type: data.type,
        itemId: itemId(),
        input: customInput(data.input),
      };
    case "setWatched":
      return {
        type: data.type,
        itemId: itemId(),
        entries: list(data.entries, watchedState),
        progressAt:
          data.progressAt === null ? null : timestamp(data.progressAt),
      };
    case "addEntry":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        season: optional(data.season, (v) => whole(v, 1, 1000, "season")),
        number: entryNumber(data.number),
        title: text(data.title, 160, "entry title", 0),
      };
    case "addMovie":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        title: text(data.title, 160, "entry title"),
        year: optional(data.year, (v) => {
          check(typeof v === "string" && /^\d{4}$/.test(v), "year");
          year(Number(v));
          return v;
        }),
        date: optional(data.date, (v) => {
          check(
            typeof v === "string" &&
              /^\d{4}-\d{2}-\d{2}$/.test(v) &&
              !Number.isNaN(Date.parse(v)),
            "date",
          );
          year(Number((v as string).slice(0, 4)));
          return v as string;
        }),
        isShort: optional(data.isShort, flag),
        isSpecial: optional(data.isSpecial, flag),
        tmdbId: optional(data.tmdbId, tmdbId),
        runtime: optional(data.runtime, minutes),
        fromSource: optional(data.fromSource, flag),
      };
    case "setPosition":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        position: data.position === null ? null : minutes(data.position),
      };
    case "setEntryNote":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        note: entryNote(data.note),
      };
    case "setEntryLink":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        link: data.link === null ? null : link(data.link),
      };
    case "setEntryTag":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        tag: text(data.tag, 40, "tag", 0),
      };
    case "setShort":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        isShort: flag(data.isShort),
      };
    case "moveEntry":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        targetId: id(data.targetId),
      };
    case "renameEntry":
      return {
        type: data.type,
        itemId: itemId(),
        entryId: entryId(),
        title: text(data.title, 160, "entry title"),
      };
    case "removeEntry":
      return { type: data.type, itemId: itemId(), entryId: entryId() };
    case "restoreHidden":
      return {
        type: data.type,
        itemId: itemId(),
        entryIds: list(data.entryIds, id, 500),
      };
    case "liftChapterLimit":
      return { type: data.type, itemId: itemId() };
    case "restoreEntry":
      return {
        type: data.type,
        itemId: itemId(),
        entry: entry(data.entry),
        index: whole(data.index, 0, MAX_ENTRIES, "position"),
      };
    case "updateItem":
      return {
        type: data.type,
        itemId: itemId(),
        notes: clearable(data.notes, (v) => text(v, 1000, "notes", 0)),
        tag: clearable(data.tag, (v) => text(v, 40, "tag")),
        source: clearable(data.source, source),
        link: clearable(data.link, link),
        title: optional(data.title, (v) => text(v, 120, "title")),
        year: clearable(data.year, year),
        newestFirst: optional(data.newestFirst, flag),
        suggestionDismissed: optional(data.suggestionDismissed, flag),
        skipped: optional(data.skipped, flag),
        pinned: optional(data.pinned, flag),
      };
    case "removeItems":
      return { type: data.type, itemIds: itemIds() };
    case "createGroup":
      return {
        type: data.type,
        groupId: id(data.groupId),
        name: text(data.name, 120, "name"),
        // A group with no titles would vanish at once, so it is refused.
        itemIds: nonEmpty(itemIds(), "a group needs at least one title"),
      };
    case "addToGroup":
    case "removeFromGroup":
      return {
        type: data.type,
        groupId: id(data.groupId),
        itemIds: itemIds(),
      };
    case "renameGroup":
      return {
        type: data.type,
        groupId: id(data.groupId),
        name: text(data.name, 120, "name"),
      };
    case "setGroupRanked":
      return {
        type: data.type,
        groupId: id(data.groupId),
        ranked: flag(data.ranked),
      };
    case "reorderGroup":
      return {
        type: data.type,
        groupId: id(data.groupId),
        itemIds: itemIds(),
      };
    case "setGroupDescription":
      return {
        type: data.type,
        groupId: id(data.groupId),
        // May be empty: that clears it.
        description: text(data.description, 500, "description", 0),
      };
    case "setShareListed":
    case "setShareSources":
    case "setShareOwnTitles":
    case "setShareEntries":
      return {
        type: data.type,
        groupId: id(data.groupId),
        on: data.on === true,
      };
    case "shareGroup":
      return {
        type: data.type,
        groupId: id(data.groupId),
        kind: kind(data.kind),
        ...(data.order === undefined ? {} : { order: seriesOrder(data.order) }),
      };
    case "setShareKind":
      return {
        type: data.type,
        groupId: id(data.groupId),
        kind: kind(data.kind),
      };
    case "setShareOrder":
      return {
        type: data.type,
        groupId: id(data.groupId),
        order: seriesOrder(data.order),
      };
    case "unshareGroup":
      return { type: data.type, groupId: id(data.groupId) };
    default:
      throw new InvalidInput("unknown change");
  }
}
