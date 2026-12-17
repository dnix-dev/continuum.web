// Where a title is watched or read, passed on with a shared group when its
// owner allows it. It arrives as the bare address in the copy's note, and only
// in a title with an empty note and no place of its own yet.
import { db } from "@/server/db";
import { shareableLink } from "@/lib/sharedSource";

/**
 * Writes the link of the viewer's titles from the shared group they copied (or
 * `token`'s, on the first import) into their notes. A title the viewer already
 * wrote a note for, or set a service, name or link for, is left as it is.
 */
export async function fillSharedSources(
  userId: string,
  groupId: string,
  token?: string,
) {
  const own = await db.group.findFirst({
    where: { id: groupId, userId },
    select: { sourceToken: true },
  });
  const from = token ?? own?.sourceToken;
  if (!from) return;
  const shared = await db.group.findUnique({
    where: { shareToken: from },
    select: {
      shareSources: true,
      memberships: {
        select: {
          item: {
            select: {
              catalogTitleId: true,
              customTypeId: true,
              sourceKey: true,
              sourceName: true,
              sourceUrl: true,
              notes: true,
            },
          },
        },
      },
    },
  });
  if (!shared?.shareSources) return;

  // Every link is copied as the bare address, into the note, so the
  // placeholders in it follow the copy's own progress.
  const links = new Map<string, string>();
  for (const { item } of shared.memberships) {
    if (!item.catalogTitleId || item.customTypeId) continue;
    const link = shareableLink(
      {
        key: item.sourceKey ?? undefined,
        name: item.sourceName ?? undefined,
        url: item.sourceUrl ?? undefined,
      },
      item.notes ?? undefined,
    );
    if (!link) continue;
    links.set(
      item.catalogTitleId,
      link.from === "source" ? link.url : link.template,
    );
  }
  if (links.size === 0) return;

  const mine = await db.libraryItem.findMany({
    where: {
      userId,
      catalogTitleId: { in: [...links.keys()] },
      sourceKey: null,
      sourceName: null,
      sourceUrl: null,
    },
    select: { id: true, catalogTitleId: true, notes: true },
  });
  for (const item of mine) {
    const link = item.catalogTitleId && links.get(item.catalogTitleId);
    if (!link || item.notes?.trim()) continue;
    // Checked again in the update itself, so a note written a moment ago stays.
    await db.libraryItem.updateMany({
      where: {
        id: item.id,
        userId,
        sourceKey: null,
        sourceName: null,
        sourceUrl: null,
        OR: [{ notes: null }, { notes: "" }],
      },
      data: { notes: link.slice(0, 1000) },
    });
  }
}
