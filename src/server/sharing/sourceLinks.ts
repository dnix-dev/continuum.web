// Where a title is watched or read, passed on with a shared group when its
// owner allows it. It arrives as the copy's own "where you watch or read", and
// only in a title with no place of its own yet. Notes are never copied.
import { db } from "@/server/db";
import { shareableLink, type Shareable } from "@/lib/sharedSource";
import { sourceKind } from "@/lib/sources";
import type { MediaType } from "@/types/media";

/**
 * Sets where the viewer's titles from the shared group they copied (or
 * `token`'s, on the first import) are watched or read. A title the viewer
 * already set a service, name or link for is left as it is.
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
      key: item.sourceKey ?? undefined,
      name: item.sourceName ?? undefined,
      url: item.sourceUrl ?? undefined,
    });
    if (link) links.set(item.catalogTitleId, link);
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
    select: {
      id: true,
      catalogTitleId: true,
      type: true,
      catalogTitle: { select: { type: true } },
    },
  });
  for (const item of mine) {
    const link = item.catalogTitleId && links.get(item.catalogTitleId);
    if (!link) continue;
    const type = (item.type ?? item.catalogTitle?.type)?.toLowerCase();
    // Watching has a grid of services, so "Other" holds a name and a link.
    const key =
      type && sourceKind(type as MediaType) === "watch" ? "other" : null;
    // Checked again in the update itself, so a source set a moment ago stays.
    await db.libraryItem.updateMany({
      where: {
        id: item.id,
        userId,
        sourceKey: null,
        sourceName: null,
        sourceUrl: null,
      },
      data: {
        sourceKey: key,
        sourceName: link.label.slice(0, 60),
        sourceUrl: link.template.slice(0, 500),
      },
    });
  }
}
