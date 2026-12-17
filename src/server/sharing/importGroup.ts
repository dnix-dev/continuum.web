// Copying a shared group into someone's library. Titles they already have
// are reused, so their progress and notes apply; the rest are added from the
// catalogue. The copy is a group of its own.
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { LIST_ORDER } from "@/server/library/listOps";
import { applyOp } from "@/server/library/apply";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";
import { statusOf, type Status } from "@/lib/status";
import { ITEM_INCLUDE, rowsOf, typeOf } from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { alreadyHas } from "@/server/sharing/alreadyAdded";
import { posterFor } from "@/server/sharing/posters";
import { fillSharedSources } from "@/server/sharing/sourceLinks";
import { itemsFor } from "@/server/sharing/titleItems";

export type ImportResult =
  | { ok: true; groupId: string }
  | {
      ok: false;
      reason: "gone" | "empty" | "own" | "added" | "holds" | "failed";
    };

export async function importSharedGroup(
  userId: string,
  token: string,
  options: {
    /** Follow the creator for new titles. Left out: yes for a new group, no for a merge. */
    follow?: boolean;
  } = {},
): Promise<ImportResult> {
  const group = await db.group.findUnique({
    where: { shareToken: token },
    include: {
      memberships: {
        orderBy: LIST_ORDER,
        include: {
          item: {
            include: {
              catalogTitle: {
                include: { _count: { select: { entries: true } } },
              },
              _count: { select: { entries: true } },
            },
          },
        },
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
              {
                ...item.catalogTitle,
                from: item,
                // A comic the source lists no chapters for: the sharer's own
                // chapter count, so it can be added with the same total.
                chapters:
                  item.catalogTitle._count.entries === 0
                    ? item._count.entries || undefined
                    : undefined,
              },
            ] as const,
          ]
        : [],
    ),
  );
  if (titles.size === 0) return { ok: false, reason: "empty" };
  const had = await alreadyHas(userId, group.name, [...titles.keys()], token);
  if (had) return { ok: false, reason: had };

  try {
    const itemIds = await itemsFor(userId, titles);

    // A group already called the same (ignoring case) takes the titles, so the
    // library does not end up with two groups of one name.
    const sameName = await sameNamedGroup(userId, group.name);
    const groupId = sameName?.id ?? randomUUID();
    // A group follows one creator. One that follows someone else is left so;
    // switching it is for the person to do, by unlinking first.
    const followsOther = Boolean(
      sameName?.sourceToken && sameName.sourceToken !== token,
    );
    const follow = !followsOther && (options.follow ?? !sameName);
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
      // It arrives in the creator's order, and numbered if theirs is.
      if (group.memberships.some((member) => member.position !== null)) {
        await applyOp(
          userId,
          parseOp({ type: "reorderGroup", groupId, itemIds }),
        );
      }
      if (group.ranked) {
        await applyOp(
          userId,
          parseOp({ type: "setGroupRanked", groupId, ranked: true }),
        );
      }
    }
    if (follow) {
      await db.group.updateMany({
        where: { id: groupId, userId },
        data: {
          sourceToken: token,
          formerSourceToken: null,
          creatorTitleIds: [...titles.keys()],
        },
      });
    } else if (!sameName) {
      await db.group.updateMany({
        where: { id: groupId, userId },
        data: { formerSourceToken: token, creatorTitleIds: [...titles.keys()] },
      });
    }
    // Where to watch or read, when the creator shares it: only into titles
    // that have none, so nothing of theirs is replaced.
    await fillSharedSources(userId, groupId, token);
    // Counted anonymously, for the presets on the dashboard. A person counts
    // once for a group, however many times they add it and delete the copy.
    const first = await db.groupImport.createMany({
      data: [{ groupId: group.id, userId }],
      skipDuplicates: true,
    });
    if (first.count > 0) {
      await db.group.updateMany({
        where: { id: group.id },
        data: { importCount: { increment: 1 } },
      });
    }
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
  /**
   * Only when it would join a group of theirs that has the same name: whether
   * this title is added to that group (true), or is in it already (false).
   */
  joins?: boolean;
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
      /** The group being merged into already follows this creator. */
      mergeFollowsThis?: boolean;
      /** ...or follows another: that creator's name, so following can't be switched. */
      mergeFollowsOther?: string;
    }
  | { ok: false; reason: "gone" | "empty" | "own" | "added" | "holds" };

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
  const had = await alreadyHas(userId, group.name, catalogIds, token);
  if (had) return { ok: false, reason: had };
  const owned = await db.libraryItem.findMany({
    where: { userId, catalogTitleId: { in: catalogIds } },
    include: ITEM_INCLUDE,
    orderBy: { id: "asc" },
  });
  // A same-named group of theirs takes the titles: which it holds already.
  const same = await sameNamedGroup(userId, group.name);
  const held = same
    ? new Set(
        (
          await db.groupMembership.findMany({
            where: { groupId: same.id },
            select: { item: { select: { catalogTitleId: true } } },
          })
        ).map(({ item }) => item.catalogTitleId),
      )
    : undefined;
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
      joins: held ? !held.has(item.catalogTitleId) : undefined,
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
        type: typeLabel((item.type ?? catalog.type).toLowerCase() as MediaType),
        year: catalog.year ?? undefined,
        posterUrl: posterFor(item, token),
        joins: held ? true : undefined,
        status: "new",
        watched: 0,
        total: 0,
      },
    ];
  });
  // Who the group being merged into follows, if someone else than this creator.
  const other =
    same?.sourceToken && same.sourceToken !== token
      ? ((
          await db.group.findUnique({
            where: { shareToken: same.sourceToken },
            select: { user: { select: { name: true } } },
          })
        )?.user.name ?? "another creator")
      : undefined;
  return {
    ok: true,
    name: group.name,
    titles: [...kept, ...fresh],
    mergeInto: same?.name,
    mergeFollowsThis: same ? same.sourceToken === token : undefined,
    mergeFollowsOther: other,
  };
}

/** A group the viewer already has with this name, ignoring case. */
function sameNamedGroup(userId: string, name: string) {
  return db.group.findFirst({
    where: { userId, name: { equals: name, mode: "insensitive" } },
    orderBy: { id: "asc" },
    select: { id: true, name: true, sourceToken: true },
  });
}
