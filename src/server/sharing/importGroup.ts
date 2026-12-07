// Copying a shared group into someone's library. Titles they already have
// are reused, so their progress and notes apply; the rest are added from the
// catalogue. The copy is a group of its own.
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { applyOp } from "@/server/library/apply";
import { parseOp } from "@/server/library/validate";

export type ImportResult =
  | { ok: true; groupId: string }
  | { ok: false; reason: "gone" | "empty" | "own" | "failed" };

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

    const groupId = randomUUID();
    await applyOp(
      userId,
      parseOp({
        type: "createGroup",
        groupId,
        name: group.name,
        itemIds: [...new Set(itemIds)],
      }),
    );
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
