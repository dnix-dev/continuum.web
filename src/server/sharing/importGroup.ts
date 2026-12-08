// Copying a shared group into someone's library. Titles they already have
// are reused, so their progress and notes apply; the rest are added from the
// catalogue. The copy is a group of its own.
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { applyOp } from "@/server/library/apply";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";
import { statusOf, type Status } from "@/lib/status";
import { ITEM_INCLUDE, rowsOf, typeOf } from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { alreadyAdded } from "@/server/sharing/alreadyAdded";
import { posterFor } from "@/server/sharing/posters";
import { itemsFor } from "@/server/sharing/titleItems";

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
        ? [
            [
              item.catalogTitle.id,
              { ...item.catalogTitle, from: item },
            ] as const,
          ]
        : [],
    ),
  );
  if (titles.size === 0) return { ok: false, reason: "empty" };
  if (await alreadyAdded(userId, group.name, [...titles.keys()])) {
    return { ok: false, reason: "added" };
  }

  try {
    const itemIds = await itemsFor(userId, titles);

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
          itemIds,
        }),
      );
    } else {
      await applyOp(
        userId,
        parseOp({
          type: "createGroup",
          groupId,
          name: group.name,
          itemIds,
        }),
      );
    }
    await db.group.updateMany({
      where: { id: groupId, userId },
      data: { sourceToken: token },
    });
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

/** One title of the group, as the confirm lists it. */
export type PreviewTitle = {
  id: string;
  /** The viewer has it: its name, progress and status are their own. */
  owned: boolean;
  name: string;
  /** The type's label, e.g. "TV Series". */
  type: string;
  year?: number;
  posterUrl?: string;
  /** Done, ongoing (progress) or not started. */
  status: Status;
  /** Entries watched, and entries in all, as the title's own row counts them. */
  watched: number;
  total: number;
};

export type ImportPreview =
  | {
      ok: true;
      name: string;
      /** The viewer's own titles first, then the new ones. */
      titles: PreviewTitle[];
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
  const shared = new Map(
    group.memberships.flatMap(({ item }) =>
      item.catalogTitle && !item.customTypeId
        ? [[item.catalogTitle.id, item] as const]
        : [],
    ),
  );
  const catalogIds = [...shared.keys()];
  if (catalogIds.length === 0) return { ok: false, reason: "empty" };
  if (await alreadyAdded(userId, group.name, catalogIds)) {
    return { ok: false, reason: "added" };
  }
  const owned = await db.libraryItem.findMany({
    where: { userId, catalogTitleId: { in: catalogIds } },
    include: ITEM_INCLUDE,
    orderBy: { id: "asc" },
  });
  // Name, kind, year, poster and progress, as the viewer sees them.
  const kept: PreviewTitle[] = owned.map((item) => {
    const catalog = item.catalogTitle;
    const entries = rowsOf(item).map((row) => row.entry);
    return {
      id: item.id,
      owned: true,
      name: item.title ?? catalog?.title ?? "Untitled",
      type: typeLabel(typeOf(item)),
      year: item.year ?? catalog?.year ?? undefined,
      posterUrl: item.posterUrl ?? catalog?.posterUrl ?? undefined,
      status: statusOf(entries),
      watched: entries.filter((entry) => entry.watched).length,
      total: entries.length,
    };
  });
  // The rest come from the catalogue, never the sharer's own copy.
  const have = new Set(owned.map((item) => item.catalogTitleId));
  const fresh = [...shared].flatMap(([id, item]): PreviewTitle[] => {
    const catalog = item.catalogTitle!;
    if (have.has(id)) return [];
    return [
      {
        id,
        owned: false,
        name: catalog.title,
        type: typeLabel(
          (item.type ?? catalog.type).toLowerCase() as MediaType,
        ),
        year: catalog.year ?? undefined,
        posterUrl: posterFor(item, token),
        status: "new",
        watched: 0,
        total: 0,
      },
    ];
  });
  const same = await sameNamedGroup(userId, group.name);
  return {
    ok: true,
    name: group.name,
    titles: [...kept, ...fresh],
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
