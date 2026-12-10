// The titles behind a share link, as the source ids the library uses.
import type { Tx } from "@/server/library/context";

export async function sharedSources(db: Pick<Tx, "group">, tokens: string[]) {
  const groups = await db.group.findMany({
    where: { shareToken: { in: tokens } },
    select: {
      shareToken: true,
      user: { select: { name: true } },
      memberships: {
        select: {
          item: {
            select: {
              customTypeId: true,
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
        // As an import takes them: only titles from a source.
        titles: group.memberships.flatMap(({ item }) =>
          item.catalogTitle && !item.customTypeId
            ? [
                `${item.catalogTitle.source.toLowerCase()}:${item.catalogTitle.externalId}`,
              ]
            : [],
        ),
      },
    ]),
  );
}
