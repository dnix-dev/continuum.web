// New titles in the shared group an imported group was copied from. Only the
// owner's title list is read, and only while the link used is still live.
// Titles are only ever added; what the owner removes stays.
import { typeLabel } from "@/lib/mediaTypes";
import type { SourceUpdates } from "@/lib/sourceUpdates";
import { db } from "@/server/db";
import { applyOp } from "@/server/library/apply";
import { ITEM_INCLUDE, typeOf } from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { pictureOf } from "@/server/sharing/shared";
import { posterFor } from "@/server/sharing/posters";
import { itemsFor } from "@/server/sharing/titleItems";

/** What the source has that this group of the viewer's does not. */
async function missing(userId: string, groupId: string) {
  const mine = await db.group.findFirst({
    where: { id: groupId, userId },
    select: {
      sourceToken: true,
      memberships: {
        select: {
          item: {
            select: {
              catalogTitleId: true,
              title: true,
              catalogTitle: { select: { title: true } },
            },
          },
        },
      },
    },
  });
  if (!mine?.sourceToken) return null;
  const source = await db.group.findUnique({
    where: { shareToken: mine.sourceToken },
    include: {
      user: { select: { name: true, image: true } },
      memberships: {
        orderBy: { addedAt: "asc" },
        include: { item: { include: ITEM_INCLUDE } },
      },
    },
  });
  if (!source) return null;
  const have = new Set(mine.memberships.map((m) => m.item.catalogTitleId));
  const creator = {
    name: source.user.name,
    picture: pictureOf(source.user.image, mine.sourceToken),
  };
  const titles = new Map(
    source.memberships.flatMap(({ item }) =>
      item.catalogTitle && !item.customTypeId && !have.has(item.catalogTitle.id)
        ? [
            [
              item.catalogTitle.id,
              {
                ...item.catalogTitle,
                kind: typeLabel(typeOf(item)),
                from: item,
                poster: posterFor(item, mine.sourceToken!),
              },
            ] as const,
          ]
        : [],
    ),
  );
  // And the other way round: what is only in the viewer's.
  const theirs = new Set(
    source.memberships.flatMap(({ item }) =>
      item.catalogTitleId && !item.customTypeId ? item.catalogTitleId : [],
    ),
  );
  const extra = mine.memberships.flatMap(({ item }) =>
    item.catalogTitleId && theirs.has(item.catalogTitleId)
      ? []
      : [item.title ?? item.catalogTitle?.title ?? "Untitled"],
  );
  return { creator, titles, extra };
}

export async function sourceUpdates(
  userId: string,
  groupId: string,
): Promise<SourceUpdates> {
  const found = await missing(userId, groupId);
  if (!found) return { ok: false, reason: "gone" };
  return {
    ok: true,
    creator: found.creator,
    extra: found.extra,
    titles: [...found.titles].map(([id, catalog]) => ({
      id,
      name: catalog.title,
      type: catalog.kind,
      year: catalog.year ?? undefined,
      posterUrl: catalog.poster,
    })),
  };
}

export async function addSourceTitles(
  userId: string,
  groupId: string,
): Promise<{ ok: boolean }> {
  try {
    const titles = (await missing(userId, groupId))?.titles;
    if (!titles) return { ok: false };
    if (titles.size === 0) return { ok: true };
    const itemIds = await itemsFor(userId, titles);
    await applyOp(userId, parseOp({ type: "addToGroup", groupId, itemIds }));
    return { ok: true };
  } catch (error) {
    console.error("Adding new titles from a shared group failed:", error);
    return { ok: false };
  }
}

/** Stops following the creator, remembering the link for a relink. */
export async function unlinkSource(userId: string, groupId: string) {
  const group = await db.group.findFirst({
    where: { id: groupId, userId },
    select: { sourceToken: true },
  });
  if (!group?.sourceToken) return;
  await db.group.updateMany({
    where: { id: groupId, userId },
    data: { sourceToken: null, formerSourceToken: group.sourceToken },
  });
}

/** Follows the creator again, while their link still works. */
export async function relinkSource(userId: string, groupId: string) {
  const group = await db.group.findFirst({
    where: { id: groupId, userId, sourceToken: null },
    select: { formerSourceToken: true },
  });
  const token = group?.formerSourceToken;
  if (!token) return;
  const live = await db.group.findUnique({
    where: { shareToken: token },
    select: { id: true },
  });
  if (!live) return;
  await db.group.updateMany({
    where: { id: groupId, userId },
    data: { sourceToken: token, formerSourceToken: null },
  });
}
