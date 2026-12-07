// Shared groups that others made, found by name when adding titles. A
// person's own groups never show to them here, and nothing shows at all when
// they have turned the setting off.
import { db } from "@/server/db";
import { pictureOf } from "@/server/sharing/shared";

export type SharedGroupHit = {
  token: string;
  name: string;
  /** Titles from search, as the shared page lists them. */
  count: number;
  sharer: { name: string; picture?: { src: string } };
};

export type GroupAnswer =
  { status: "ok"; groups: SharedGroupHit[] } | { status: "off" };

const LIMIT = 20;

export async function searchSharedGroups(
  viewerId: string,
  term: string,
): Promise<GroupAnswer> {
  const viewer = await db.user.findUniqueOrThrow({
    where: { id: viewerId },
    select: { showSharedGroups: true },
  });
  if (!viewer.showSharedGroups) return { status: "off" };

  const found = await db.group.findMany({
    where: {
      shareToken: { not: null },
      userId: { not: viewerId },
      name: { contains: term, mode: "insensitive" },
    },
    orderBy: { sharedAt: "desc" },
    take: LIMIT,
    include: {
      user: { select: { name: true, image: true } },
      memberships: {
        select: {
          item: { select: { catalogTitleId: true, customTypeId: true } },
        },
      },
    },
  });

  const groups = found.flatMap((group): SharedGroupHit[] => {
    const count = group.memberships.filter(
      ({ item }) => item.catalogTitleId && !item.customTypeId,
    ).length;
    // A group with nothing from search has nothing to add.
    if (!group.shareToken || count === 0) return [];
    return [
      {
        token: group.shareToken,
        name: group.name,
        count,
        sharer: {
          name: group.user.name,
          picture: pictureOf(group.user.image, group.shareToken),
        },
      },
    ];
  });
  return { status: "ok", groups };
}

/** The viewer's setting: whether shared groups show when they add titles. */
export async function setShowSharedGroups(userId: string, on: boolean) {
  await db.user.update({
    where: { id: userId },
    data: { showSharedGroups: on },
  });
}

export async function readShowSharedGroups(userId: string) {
  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { showSharedGroups: true },
  });
  return user.showSharedGroups;
}
