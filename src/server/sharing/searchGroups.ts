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
  /** The first three titles from search, for the stacked covers. */
  covers: { id: string; title: string; posterUrl?: string }[];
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
      memberships: { select: MEMBERSHIP_SELECT },
    },
  });

  return { status: "ok", groups: toHits(found) };
}

// The fields a hit needs: whether a title is from search, and its cover.
const MEMBERSHIP_SELECT = {
  item: {
    select: {
      id: true,
      catalogTitleId: true,
      customTypeId: true,
      catalogTitle: { select: { title: true, posterUrl: true } },
    },
  },
} as const;

type Found = {
  name: string;
  shareToken: string | null;
  user: { name: string; image: string | null };
  memberships: {
    item: {
      id: string;
      catalogTitleId: string | null;
      customTypeId: string | null;
      catalogTitle: { title: string; posterUrl: string | null } | null;
    };
  }[];
}[];

// A group with nothing from search has nothing to add, so it is left out.
function toHits(found: Found): SharedGroupHit[] {
  return found.flatMap((group): SharedGroupHit[] => {
    const shareable = group.memberships.flatMap(({ item }) =>
      item.catalogTitleId && !item.customTypeId && item.catalogTitle
        ? [{ id: item.id, catalog: item.catalogTitle }]
        : [],
    );
    if (!group.shareToken || shareable.length === 0) return [];
    return [
      {
        token: group.shareToken,
        name: group.name,
        count: shareable.length,
        covers: shareable.slice(0, 3).map(({ id, catalog }) => ({
          id,
          title: catalog.title,
          posterUrl: catalog.posterUrl ?? undefined,
        })),
        sharer: {
          name: group.user.name,
          picture: pictureOf(group.user.image, group.shareToken),
        },
      },
    ];
  });
}

/**
 * The presets on an empty dashboard: the most-imported groups shared right now.
 * No minimum count, so a new group can show; only groups with titles from
 * search are offered.
 */
export async function topSharedGroups(
  viewerId: string,
  limit = 10,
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
      memberships: {
        some: { item: { catalogTitleId: { not: null }, customTypeId: null } },
      },
    },
    orderBy: [{ importCount: "desc" }, { sharedAt: "desc" }],
    take: limit,
    include: {
      user: { select: { name: true, image: true } },
      memberships: { select: MEMBERSHIP_SELECT },
    },
  });
  return { status: "ok", groups: toHits(found) };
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
