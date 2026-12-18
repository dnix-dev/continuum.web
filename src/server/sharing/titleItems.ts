// The viewer's own title for each of a shared group's catalogue titles.
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { applyOp } from "@/server/library/apply";
import { parseOp } from "@/server/library/validate";
import { copyPoster } from "@/server/sharing/posters";

/**
 * Titles already in the library are reused, so their progress and notes apply;
 * the rest are added from the catalogue.
 */
export async function itemsFor(
  userId: string,
  titles: Parameters<typeof itemMapFor>[1],
) {
  return [...new Set((await itemMapFor(userId, titles)).values())];
}

/** The same, by catalogue id, so a caller can keep the group's order. */
export async function itemMapFor(
  userId: string,
  titles: Map<
    string,
    {
      source: string;
      externalId: string;
      /** For a title the source has no chapters for: how many to add it with. */
      chapters?: number;
      /** The sharer's title, for a picture the source lacks. */
      from: Parameters<typeof copyPoster>[2];
    }
  >,
) {
  const owned = await db.libraryItem.findMany({
    where: { userId, catalogTitleId: { in: [...titles.keys()] } },
    select: { id: true, catalogTitleId: true },
  });
  const have = new Map(owned.map((row) => [row.catalogTitleId, row.id]));

  const itemIds = new Map<string, string>();
  for (const [catalogId, catalog] of titles) {
    const existing = have.get(catalogId);
    if (existing) {
      itemIds.set(catalogId, existing);
      continue;
    }
    // The same id form a search result has.
    const added = await applyOp(
      userId,
      parseOp({
        type: "addFromSearch",
        itemId: randomUUID(),
        resultId: `${catalog.source.toLowerCase()}:${catalog.externalId}`,
        chapters: catalog.chapters,
      }),
    );
    if (!added?.id) throw new Error("title not added");
    await copyPoster(userId, added.id, catalog.from);
    itemIds.set(catalogId, added.id);
  }
  return itemIds;
}
