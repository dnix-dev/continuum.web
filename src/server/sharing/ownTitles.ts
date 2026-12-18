// Titles typed in with "Add your own", passed on with a shared group when its
// owner allows it. A copy is a title of the viewer's own, made from the name,
// type, year and number of entries; progress, notes and tags never go.
import { randomUUID } from "node:crypto";
import type { MediaType, TypeAction } from "@/types/media";
import { makeCustomType } from "@/lib/mediaTypes";
import { db } from "@/server/db";
import { applyOp } from "@/server/library/apply";
import { ITEM_INCLUDE } from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { ownTitleInput, ownTitleKey } from "@/lib/ownTitles";
import { shareableLink } from "@/lib/sharedSource";
import { copyPoster } from "@/server/sharing/posters";

type Row = {
  catalogTitleId: string | null;
  customTypeId: string | null;
  type: string | null;
  title: string | null;
  /** A type the person made: its name, which is all that tells it apart. */
  customType?: { name: string } | null;
};

/** The type a copy is made with: a built-in one, or the person's own type. */
export function typeStringOf(
  item: Pick<Row, "type"> & {
    customType?: { name: string; unit: string; action: string } | null;
  },
): MediaType {
  if (item.type === "CUSTOM" && item.customType) {
    const { action, unit, name } = item.customType;
    return makeCustomType(action.toLowerCase() as TypeAction, unit, name);
  }
  return (item.type ?? "series").toLowerCase() as MediaType;
}

/** Typed in by hand, and a title a copy can be made of. */
export function ownSharable(item: Row) {
  if (item.catalogTitleId || !item.title || !item.type) return false;
  // A collection holds films of its own.
  if (item.type === "COLLECTION") return false;
  // A type the person made goes with the title, once its details are loaded.
  if (item.type === "CUSTOM")
    return Boolean(item.customTypeId && item.customType);
  return !item.customTypeId;
}

/** Tells the same typed-in title apart, by name, type and year. */
export const keyOf = (item: Row & { year: number | null }) =>
  ownTitleKey({
    title: item.title ?? "",
    type: (item.type ?? "").toLowerCase(),
    typeName:
      item.type === "CUSTOM" && item.customType
        ? item.customType.name
        : undefined,
    year: item.year,
  });

/** The same title as a copied group's comparison sees it (see `comparisonId`). */
export const comparisonKey = (item: Row & { year: number | null }) =>
  `own:${keyOf(item)}`;

/** The viewer's own typed-in titles, by key; the oldest wins a repeat. */
export async function viewerOwnItems(userId: string) {
  const items = await db.libraryItem.findMany({
    where: {
      userId,
      catalogTitleId: null,
      title: { not: null },
      type: { not: "COLLECTION" },
    },
    include: ITEM_INCLUDE,
    orderBy: { id: "asc" },
  });
  const byKey = new Map<string, (typeof items)[number]>();
  for (const item of items) {
    const key = keyOf(item);
    if (!byKey.has(key)) byKey.set(key, item);
  }
  return byKey;
}

/**
 * What a shared group holds, for telling whether someone has it already: the
 * catalogue ids of its titles from search, and the keys of the typed-in titles
 * it passes on, when it does.
 */
export function holdingIds(
  memberships: {
    item: Row & { year: number | null };
  }[],
  withOwn: boolean,
) {
  return memberships.flatMap(({ item }) =>
    item.catalogTitleId && !item.customTypeId
      ? [item.catalogTitleId]
      : withOwn && ownSharable(item)
        ? [comparisonKey(item)]
        : [],
  );
}

/** Only the keys of the viewer's own typed-in titles: enough to say which they have. */
export async function viewerOwnKeys(userId: string) {
  const items = await db.libraryItem.findMany({
    where: {
      userId,
      catalogTitleId: null,
      title: { not: null },
      type: { not: "COLLECTION" },
    },
    select: {
      title: true,
      type: true,
      year: true,
      customType: { select: { name: true } },
    },
  });
  return new Set(
    items.map((item) =>
      keyOf({ ...item, catalogTitleId: null, customTypeId: null }),
    ),
  );
}

type Shared = Row & {
  customType?: { name: string; unit: string; action: string } | null;
  id: string;
  year: number | null;
  posterUrl: string | null;
  linkName: string | null;
  linkUrl: string | null;
};

/**
 * The viewer's own title for each of the sharer's typed-in ones, by the
 * sharer's item id. One they have already (same name, type and year) is reused,
 * so their progress and notes apply; the rest are made.
 */
export async function ownItemsFor(
  userId: string,
  items: Shared[],
  withLinks: boolean,
) {
  const out = new Map<string, string>();
  if (items.length === 0) return out;
  const mine = await viewerOwnItems(userId);
  const counts = new Map(
    (
      await db.userEntry.groupBy({
        by: ["itemId"],
        where: { itemId: { in: items.map((item) => item.id) }, hidden: false },
        _count: { _all: true },
      })
    ).map((row) => [row.itemId, row._count._all]),
  );
  const made = new Map<string, string>();
  for (const item of items) {
    const key = keyOf(item);
    const have = mine.get(key)?.id ?? made.get(key);
    if (have) {
      out.set(item.id, have);
      continue;
    }
    const id = randomUUID();
    await applyOp(
      userId,
      parseOp({
        type: "addCustom",
        itemId: id,
        input: ownTitleInput({
          title: item.title!,
          type: typeStringOf(item),
          year: item.year ?? undefined,
          entries: counts.get(item.id) ?? 1,
        }),
      }),
    );
    // A picture the sharer set is kept as the copy's own.
    await copyPoster(userId, id, { ...item, catalogTitle: null });
    const link = withLinks
      ? shareableLink({
          name: item.linkName ?? undefined,
          url: item.linkUrl ?? undefined,
        })
      : undefined;
    if (link) {
      await db.libraryItem.updateMany({
        where: { id, userId },
        data: {
          linkName: link.label.slice(0, 60),
          linkUrl: link.template.slice(0, 500),
        },
      });
    }
    made.set(key, id);
    out.set(item.id, id);
  }
  return out;
}
