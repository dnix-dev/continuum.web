// Copying a shared group into someone's library. Titles they already have
// are reused, so their progress and notes apply; the rest are added from the
// catalogue. The copy is a group of its own.
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { applyOp } from "@/server/library/apply";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf, type Status } from "@/lib/status";
import { ITEM_INCLUDE, rowsOf, typeOf } from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { alreadyAdded } from "@/server/sharing/alreadyAdded";

export type ImportResult =
  | { ok: true; groupId: string }
  | { ok: false; reason: "gone" | "empty" | "own" | "added" | "failed" };

export async function importSharedGroup(
  userId: string,
  token: string,
): Promise<ImportResult> {
  const group = await db.group.findUnique({
    where: { shareToken: token },
    include: {
      memberships: {
        orderBy: { addedAt: "asc" },
        include: { item: { include: { catalogTitle: true } } },
      },
    },
  });
  // Unknown, or stopped by its owner since the page was opened.
  if (!group) return { ok: false, reason: "gone" };
  // Your own group is already yours; a copy would only duplicate it.
  if (group.userId === userId) return { ok: false, reason: "own" };

  // Only titles from search are shared; the same check as the shared page.
  const titles = new Map(
    group.memberships.flatMap(({ item }) =>
      item.catalogTitle && !item.customTypeId
        ? [[item.catalogTitle.id, item.catalogTitle] as const]
        : [],
    ),
  );
  if (titles.size === 0) return { ok: false, reason: "empty" };
  if (await alreadyAdded(userId, group.name, [...titles.keys()])) {
    return { ok: false, reason: "added" };
  }

  try {
    const owned = await db.libraryItem.findMany({
      where: { userId, catalogTitleId: { in: [...titles.keys()] } },
      select: { id: true, catalogTitleId: true },
    });
    const have = new Map(owned.map((row) => [row.catalogTitleId, row.id]));

    const itemIds: string[] = [];
    for (const [catalogId, catalog] of titles) {
      const existing = have.get(catalogId);
      if (existing) {
        itemIds.push(existing);
        continue;
      }
      // The same id form a search result has.
      const added = await applyOp(
        userId,
        parseOp({
          type: "addFromSearch",
          itemId: randomUUID(),
          resultId: `${catalog.source.toLowerCase()}:${catalog.externalId}`,
        }),
      );
      if (!added?.id) throw new Error("title not added");
      itemIds.push(added.id);
    }

    // A group already called the same (ignoring case) takes the titles, so the
    // library does not end up with two groups of one name.
    const sameName = await sameNamedGroup(userId, group.name);
    const groupId = sameName?.id ?? randomUUID();
    if (sameName) {
      await applyOp(
        userId,
        parseOp({
          type: "addToGroup",
          groupId,
          itemIds: [...new Set(itemIds)],
        }),
      );
    } else {
      await applyOp(
        userId,
        parseOp({
          type: "createGroup",
          groupId,
          name: group.name,
          itemIds: [...new Set(itemIds)],
        }),
      );
    }
    // Counted anonymously, for the presets on the dashboard.
    await db.group.updateMany({
      where: { shareToken: token },
      data: { importCount: { increment: 1 } },
    });
    return { ok: true, groupId };
  } catch (error) {
    console.error("Importing a shared group failed:", error);
    return { ok: false, reason: "failed" };
  }
}

/** A title the viewer already has, as the confirm lists it. */
export type KeptTitle = {
  name: string;
  /** The type's label, e.g. "TV Series". */
  type: string;
  year?: number;
  posterUrl?: string;
  /** Done, ongoing (progress) or not started, from the viewer's own rows. */
  status: Status;
  /** Entries watched, and entries in all, as the title's own row counts them. */
  watched: number;
  total: number;
};

export type ImportPreview =
  | {
      ok: true;
      name: string;
      count: number;
      /** Titles the viewer already has: these keep their progress and notes. */
      keptTitles: KeptTitle[];
      mergeInto?: string;
    }
  | { ok: false; reason: "gone" | "empty" | "own" | "added" };

/**
 * What adding would do, shown before the viewer confirms: how many titles
 * they already have (kept with their progress), and whether the group will
 * join one they already have of the same name.
 */
export async function previewSharedGroup(
  userId: string,
  token: string,
): Promise<ImportPreview> {
  const group = await db.group.findUnique({
    where: { shareToken: token },
    include: {
      memberships: {
        include: { item: { include: { catalogTitle: true } } },
      },
    },
  });
  if (!group) return { ok: false, reason: "gone" };
  if (group.userId === userId) return { ok: false, reason: "own" };
  const catalogIds = group.memberships.flatMap(({ item }) =>
    item.catalogTitle && !item.customTypeId ? [item.catalogTitle.id] : [],
  );
  const count = new Set(catalogIds).size;
  if (count === 0) return { ok: false, reason: "empty" };
  if (await alreadyAdded(userId, group.name, [...new Set(catalogIds)])) {
    return { ok: false, reason: "added" };
  }
  const owned = await db.libraryItem.findMany({
    where: { userId, catalogTitleId: { in: catalogIds } },
    include: ITEM_INCLUDE,
    orderBy: { id: "asc" },
  });
  // Name, kind, year, poster and progress, as the viewer sees them.
  const keptTitles: KeptTitle[] = owned.map((item) => {
    const catalog = item.catalogTitle;
    const entries = rowsOf(item).map((row) => row.entry);
    return {
      name: item.title ?? catalog?.title ?? "Untitled",
      type: typeLabel(typeOf(item)),
      year: item.year ?? catalog?.year ?? undefined,
      posterUrl: item.posterUrl ?? catalog?.posterUrl ?? undefined,
      status: statusOf(entries),
      watched: entries.filter((entry) => entry.watched).length,
      total: entries.length,
    };
  });
  const same = await sameNamedGroup(userId, group.name);
  return {
    ok: true,
    name: group.name,
    count,
    keptTitles,
    mergeInto: same?.name,
  };
}

/** A group the viewer already has with this name, ignoring case. */
function sameNamedGroup(userId: string, name: string) {
  return db.group.findFirst({
    where: { userId, name: { equals: name, mode: "insensitive" } },
    orderBy: { id: "asc" },
    select: { id: true, name: true },
  });
}
