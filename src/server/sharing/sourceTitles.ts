// The titles behind a share link, as the source ids the library uses.
import type { Tx } from "@/server/library/context";
import { inListOrder } from "@/lib/listOrder";
import { pictureOf } from "@/server/sharing/shared";
import { comparisonKey, ownSharable } from "@/server/sharing/ownTitles";

export async function sharedSources(
  db: Pick<Tx, "group">,
  tokens: string[],
  viewerId?: string,
) {
  const groups = await db.group.findMany({
    where: { shareToken: { in: tokens } },
    select: {
      shareToken: true,
      description: true,
      kind: true,
      seriesOrder: true,
      ranked: true,
      shareOwnTitles: true,
      _count: { select: { hearts: true } },
      hearts: viewerId
        ? { where: { userId: viewerId }, select: { userId: true } }
        : false,
      user: { select: { name: true, image: true } },
      memberships: {
        select: {
          itemId: true,
          position: true,
          addedAt: true,
          item: {
            select: {
              customTypeId: true,
              catalogTitleId: true,
              type: true,
              title: true,
              year: true,
              customType: { select: { name: true } },
              catalogTitle: { select: { source: true, externalId: true } },
            },
          },
        },
      },
    },
  });
  return new Map(
    groups.map((group) => [
      group.shareToken!,
      {
        creator: group.user.name,
        description: group.description ?? undefined,
        // What the creator says it is, and how a series is ordered.
        kind: group.kind ?? "recommendations",
        seriesOrder:
          group.kind === "series" ? (group.seriesOrder ?? "custom") : undefined,
        // Whether the creator shows rank numbers: a ranking is theirs to order.
        ranked: group.ranked,
        picture: pictureOf(group.user.image, group.shareToken!),
        hearts: group._count.hearts,
        hearted: Array.isArray(group.hearts) && group.hearts.length > 0,
        // The titles in the creator's order, if they placed any: from a source,
        // and typed in when the creator passes those on.
        order: group.memberships.some((m) => m.position !== null)
          ? inListOrder(group.memberships).flatMap(({ item }) =>
              item.catalogTitleId && !item.customTypeId
                ? [item.catalogTitleId]
                : group.shareOwnTitles && ownSharable(item)
                  ? [comparisonKey(item)]
                  : [],
            )
          : undefined,
        // As an import takes them: titles from a source, and the ones typed in
        // when the creator passes those on.
        titles: group.memberships.flatMap(({ item }) =>
          item.catalogTitle && !item.customTypeId
            ? [
                `${item.catalogTitle.source.toLowerCase()}:${item.catalogTitle.externalId}`,
              ]
            : group.shareOwnTitles && ownSharable(item)
              ? [comparisonKey(item)]
              : [],
        ),
      },
    ]),
  );
}
