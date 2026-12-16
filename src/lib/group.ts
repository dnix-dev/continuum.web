import { inGroup } from "@/lib/membership";
import { lastProgress, titleLastInfo } from "@/lib/entries";
import { ACTIONS, typeInfo, typeLabel } from "@/lib/mediaTypes";
import type { MediaItem, MediaType } from "@/types/media";

/** Group names by id. A group exists while a title points at it. */
export type Groups = Record<string, string>;

export const TAGS = [
  "Original",
  "OVA",
  "Special",
  "Live action",
  "Fan-made",
  "Spin-off",
];

const TYPE_ORDER: MediaType[] = [
  "anime",
  "series",
  "movie",
  "collection",
  "manga",
  "manhwa",
  "manhua",
  "novel",
];

/** Your own types come after the built-in ones. */
function typeRank({ type }: MediaItem) {
  const index = TYPE_ORDER.indexOf(type);
  return index === -1 ? TYPE_ORDER.length : index;
}

/** Untagged and original first, then other tags, with fan-made last. */
function tagRank({ tag }: MediaItem) {
  if (!tag || tag === "Original") return 0;
  return tag === "Fan-made" ? 2 : 1;
}

export const normalizeName = (name: string) => name.trim().toLowerCase();

export const groupMembers = (library: MediaItem[], id: string) =>
  library
    .filter((item) => inGroup(item, id))
    .sort((a, b) => tagRank(a) - tagRank(b) || typeRank(a) - typeRank(b));

export type LibraryRow =
  | { kind: "item"; item: MediaItem }
  | { kind: "group"; id: string; name: string; members: MediaItem[] };

const lastEdited = (row: LibraryRow) =>
  Math.max(
    ...(row.kind === "item" ? [row.item] : row.members).map(
      (item) => item.updatedAt ?? 0,
    ),
  );

/** Sidebar rows, last edited first. A group takes one row. */
export function libraryRows(
  library: MediaItem[],
  groups: Groups,
): LibraryRow[] {
  const rows: LibraryRow[] = [];
  const seen = new Set<string>();
  for (const item of library) {
    const id = item.groupId;
    if (!id) rows.push({ kind: "item", item });
    else if (!seen.has(id)) {
      seen.add(id);
      rows.push({
        kind: "group",
        id,
        name: groups[id],
        members: groupMembers(library, id),
      });
    }
  }
  return rows.sort((a, b) => lastEdited(b) - lastEdited(a));
}

const lastMarked = (row: LibraryRow) =>
  Math.max(
    ...(row.kind === "item" ? [row.item] : row.members).map(
      (item) => item.progressAt ?? 0,
    ),
  );

/**
 * The sidebar's "Recently updated": titles you last marked watched or read,
 * latest first. Only adding a title doesn't count; see `newlyAddedRows`.
 */
export function recentRows(library: MediaItem[], groups: Groups): LibraryRow[] {
  return libraryRows(library, groups)
    .filter((row) => lastMarked(row) > 0)
    .sort((a, b) => lastMarked(b) - lastMarked(a));
}

/** When a row last became new: added, or given another film. */
const addedAt = (row: LibraryRow) =>
  Math.max(
    ...(row.kind === "item" ? [row.item] : row.members).map((item) =>
      Math.max(item.addedAt ?? 0, item.newEntriesAt ?? 0),
    ),
  );

const filmAddedAt = (row: LibraryRow) =>
  Math.max(
    ...(row.kind === "item" ? [row.item] : row.members).map(
      (item) => item.newEntriesAt ?? 0,
    ),
  );

/** How long a title counts as newly added if nothing is marked in it. */
export const NEWLY_ADDED_DAYS = 30;

/**
 * The sidebar's "Newly added": titles added (or, for a collection, given a new
 * film) in the last 30 days that you haven't marked anything in yet, or not since
 * the film came, newest first. The first mark moves one to
 * "Recently updated"; after the 30 days it drops out (it is still in All
 * library).
 */
export function newlyAddedRows(
  library: MediaItem[],
  groups: Groups,
  now: number,
): LibraryRow[] {
  const since = now - NEWLY_ADDED_DAYS * 24 * 60 * 60 * 1000;
  return libraryRows(library, groups)
    .filter(
      (row) =>
        addedAt(row) > since &&
        // Nothing marked yet, or a film arrived after the last mark.
        (lastMarked(row) === 0 || filmAddedAt(row) > lastMarked(row)),
    )
    .sort((a, b) => addedAt(b) - addedAt(a));
}

export type Suggestion =
  | { kind: "group"; id: string; name: string }
  | { kind: "item"; item: MediaItem };

/** A same-named group or title worth grouping with. Never automatic. */
export function suggestGroup(
  library: MediaItem[],
  groups: Groups,
  item: MediaItem,
): Suggestion | undefined {
  if (item.groupId) return undefined;
  const name = normalizeName(item.title);
  const group = libraryRows(library, groups).find(
    (row) => row.kind === "group" && normalizeName(row.name) === name,
  );
  if (group?.kind === "group") {
    return { kind: "group", id: group.id, name: group.name };
  }
  const other = library.find(
    (entry) =>
      entry.id !== item.id &&
      !entry.groupId &&
      normalizeName(entry.title) === name,
  );
  return other && { kind: "item", item: other };
}

/**
 * The title in a group you last made progress on, with what its page says about
 * that, or `null` when there is nothing to say.
 */
export function groupLastInfo(members: MediaItem[], groupName: string) {
  const [latest] = members
    .flatMap((item) => {
      const info = titleLastInfo(item);
      return info ? [{ item, info }] : [];
    })
    .sort((a, b) => lastProgress(b.item) - lastProgress(a.item));
  if (!latest) return null;
  const { item, info } = latest;
  // A title named like its group goes by its type instead.
  const name =
    item.title === groupName
      ? [typeLabel(item.type), item.tag].filter(Boolean).join(" · ")
      : item.title;
  return `${name} · ${info}`;
}

/**
 * The members as the group lists them: those you watch, then those you read,
 * unless it has an order of its own, whose titles come first, as placed.
 */
export function inGroupOrder<T extends { id: string; type: MediaType }>(
  members: T[],
  order: string[] = [],
): T[] {
  const usual = Object.keys(ACTIONS).flatMap((action) =>
    members.filter((item) => typeInfo(item.type).action === action),
  );
  if (!order.length) return usual;
  return [
    ...order.flatMap((itemId) => members.filter((item) => item.id === itemId)),
    ...usual.filter((item) => !order.includes(item.id)),
  ];
}
