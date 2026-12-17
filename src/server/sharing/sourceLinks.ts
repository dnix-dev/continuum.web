// A title's link, passed on with a shared group when its owner allows it. It
// arrives as the copy's own link, and only in a title with no link of its own
// yet. Notes and the "where you watch or read" reminder are never copied.
import { db } from "@/server/db";
import { shareableLink, type Shareable } from "@/lib/sharedSource";

/**
 * Sets the link of the viewer's titles from the shared group they copied (or
 * `token`'s, on the first import). A title the viewer already has a link or a
 * name for is left as it is.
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
              linkName: true,
              linkUrl: true,
            },
          },
        },
      },
    },
  });
  if (!shared?.shareSources) return;

  // The link keeps its placeholders, so it follows the copy's own progress.
  const links = new Map<string, Shareable>();
  for (const { item } of shared.memberships) {
    if (!item.catalogTitleId || item.customTypeId) continue;
    const link = shareableLink({
      name: item.linkName ?? undefined,
      url: item.linkUrl ?? undefined,
    });
    if (link) links.set(item.catalogTitleId, link);
  }
  if (links.size === 0) return;

  const mine = await db.libraryItem.findMany({
    where: {
      userId,
      catalogTitleId: { in: [...links.keys()] },
      linkName: null,
      linkUrl: null,
    },
    select: { id: true, catalogTitleId: true },
  });
  for (const item of mine) {
    const link = item.catalogTitleId && links.get(item.catalogTitleId);
    if (!link) continue;
    // Checked again in the update itself, so a link set a moment ago stays.
    await db.libraryItem.updateMany({
      where: {
        id: item.id,
        userId,
        linkName: null,
        linkUrl: null,
      },
      data: {
        linkName: link.label.slice(0, 60),
        linkUrl: link.template.slice(0, 500),
      },
    });
  }
}
