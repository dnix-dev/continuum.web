// Shared groups that others made, found by name when adding titles. A
// person's own groups never show to them here, and nothing shows at all when
// they have turned the setting off.
import type { MediaType as DbType } from "@/generated/prisma/client";
import type { MediaType } from "@/types/media";
import { basedOn, unlistedTokens, type SharedEntry } from "@/lib/originals";
import { typedName } from "@/lib/exactMatch";
import { looseIncludes, plain } from "@/lib/titleMatch";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { LIST_ORDER } from "@/server/library/listOps";
import type { GroupSort } from "@/lib/groupSort";
import { sharedEntries } from "@/server/sharing/originals";
import { posterFor } from "@/server/sharing/posters";
import { pictureOf } from "@/server/sharing/shared";
import { addedCheck } from "@/server/sharing/alreadyAdded";
import {
  comparisonKey,
  ownSharable,
  typeStringOf,
} from "@/server/sharing/ownTitles";

export type SharedGroupHit = {
  token: string;
  name: string;
  /** What the creator says about it, if anything. */
  description?: string;
  /** Titles from search, as the shared page lists them. */
  count: number;
  /** What the creator says it is. */
  kind: "series" | "recommendations";
  /** How a series is ordered. */
  seriesOrder?: "release" | "timeline" | "custom";
  /** A list of recommendations the creator ranked: people who add it get the numbers. */
  ranked?: boolean;
  /** How many times it has been copied: anonymous, shown as a number. */
  imports: number;
  /** How many people have hearted it: said aloud only from a few up. */
  hearts: number;
  /** The viewer has hearted it. */
  hearted: boolean;
  /** Whose group it began as a copy of: their name, or "your". */
  basedOn?: string;
  /** The viewer has it already, so it can't be added again. */
  added: boolean;
  /**
   * Not added by name, but one of the viewer's groups already holds every one of
   * these titles: its name, so the card can say nothing here is new.
   */
  identicalGroup?: string;
  /**
   * The viewer has a group of this name, but it lacks some of these titles:
   * adding would join it, and bring this many new titles.
   */
  sameName?: { name: string; fresh: number };
  /**
   * When found by a title inside it: the first title that matched what was
   * typed, and how many more matched.
   */
  includes?: { title: string; more: number };
  /** How many of each kind of title, from search only. */
  kinds: { type: MediaType; count: number }[];
  /** The first five titles from search, for the stacked covers. */
  covers: { id: string; title: string; posterUrl?: string }[];
  sharer: { name: string; picture?: { src: string } };
};

export type GroupAnswer =
  { status: "ok"; groups: SharedGroupHit[] } | { status: "off" };

const LIMIT = 20;

/** The order for a sort; ties go to the most imported, then the newest. */
function orderFor(sort: GroupSort) {
  switch (sort) {
    case "hearts":
      return [
        { hearts: { _count: "desc" as const } },
        { importCount: "desc" as const },
        { sharedAt: "desc" as const },
      ];
    case "newest":
      return [{ sharedAt: "desc" as const }];
    case "name":
      return [{ name: "asc" as const }, { sharedAt: "desc" as const }];
    default:
      return [{ importCount: "desc" as const }, { sharedAt: "desc" as const }];
  }
}

/**
 * Shared groups whose name holds the typed letters in other spacing: "deathnote"
 * for "Death Note". Spaces and punctuation are left out of both sides; three
 * letters at least, so a pair doesn't reach across two words.
 */
async function namedLoosely(viewerId: string, term: string) {
  const letters = plain(term);
  if (letters.length < 3) return [];
  // Letters and digits only, so nothing in it is a wildcard.
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "Group"
    WHERE "shareToken" IS NOT NULL
      AND "userId" <> ${viewerId}
      AND regexp_replace(lower("name"), '[^[:alnum:]]+', '', 'g') LIKE ${"%" + letters + "%"}
    LIMIT 100`;
  return rows.map((row) => row.id);
}

export async function searchSharedGroups(
  viewerId: string,
  term: string,
  sort: GroupSort = "imports",
  exact = false,
): Promise<GroupAnswer> {
  const viewer = await db.user.findUniqueOrThrow({
    where: { id: viewerId },
    select: { showSharedGroups: true },
  });
  if (!viewer.showSharedGroups) return { status: "off" };

  const all = await sharedEntries();
  const found = await db.group.findMany({
    where: {
      // Of the groups with the very same titles, only one is listed.
      shareToken: { not: null, notIn: unlistedTokens(all) },
      userId: { not: viewerId },
      // Exact match: the whole name is the typed words, nothing looser.
      ...(exact
        ? { name: { equals: term.trim(), mode: "insensitive" as const } }
        : {
            OR: [
              { name: { contains: term, mode: "insensitive" } },
              { id: { in: await namedLoosely(viewerId, term) } },
            ],
          }),
    },
    orderBy: orderFor(sort),
    take: LIMIT,
    include: {
      user: { select: { name: true, image: true } },
      _count: { select: { hearts: true } },
      hearts: { where: { userId: viewerId }, select: { userId: true } },
      memberships: { orderBy: LIST_ORDER, select: MEMBERSHIP_SELECT },
    },
  });

  const credit = creditFor(all, viewerId);
  return {
    status: "ok",
    groups: toHits(found, await addedCheck(viewerId), credit),
  };
}

// The fields a hit needs: whether a title is from search, and its cover.
const MEMBERSHIP_SELECT = {
  item: {
    select: {
      id: true,
      type: true,
      posterUrl: true,
      catalogTitleId: true,
      customTypeId: true,
      title: true,
      year: true,
      customType: { select: { name: true, unit: true, action: true } },
      catalogTitle: { select: { title: true, posterUrl: true, type: true } },
    },
  },
} as const;

type Found = {
  name: string;
  description: string | null;
  kind: "series" | "recommendations" | null;
  seriesOrder: "release" | "timeline" | "custom" | null;
  ranked: boolean;
  shareOwnTitles: boolean;
  shareToken: string | null;
  importCount: number;
  _count: { hearts: number };
  hearts: { userId: string }[];
  user: { name: string; image: string | null };
  memberships: {
    item: {
      id: string;
      type: DbType | null;
      posterUrl: string | null;
      catalogTitleId: string | null;
      customTypeId: string | null;
      title: string | null;
      year: number | null;
      customType: { name: string; unit: string; action: string } | null;
      catalogTitle: {
        title: string;
        posterUrl: string | null;
        type: DbType;
      } | null;
    };
  }[];
}[];

/** What to say a shared group is based on, for this viewer. */
function creditFor(all: Map<string, SharedEntry>, viewerId: string) {
  return (token: string) => {
    const entry = all.get(token);
    const origin = entry && basedOn(entry, all);
    if (!origin) return undefined;
    return origin.userId === viewerId ? "your" : origin.creator;
  };
}

/** The titles of a group that hold the typed words: the first, and how many more. */
function matchedIn(shareable: Cover[], typed: string) {
  const names = shareable.flatMap(({ catalog }) =>
    looseIncludes(catalog.title, typed) ? [catalog.title] : [],
  );
  return names.length > 0
    ? { title: names[0], more: names.length - 1 }
    : undefined;
}

/** Counts of each kind, from the titles a group has from search. */
function kindsOf(
  shareable: { type: MediaType }[],
): { type: MediaType; count: number }[] {
  const counts = new Map<MediaType, number>();
  for (const { type } of shareable)
    counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].map(([type, count]) => ({ type, count }));
}

/** One title of a group, as a hit lists it: from search, or typed in. */
type Cover = {
  id: string;
  catalogId: string;
  type: MediaType;
  catalog: { title: string; posterUrl: string | null };
  item: Found[number]["memberships"][number]["item"];
};

// A group with nothing from search has nothing to add, so it is left out.
function toHits(
  found: Found,
  has: Awaited<ReturnType<typeof addedCheck>>,
  credit: (token: string) => string | undefined,
  /** Searching by a title: what was typed, to say which titles matched. */
  title?: string,
): SharedGroupHit[] {
  return found.flatMap((group): SharedGroupHit[] => {
    const shareable = group.memberships.flatMap(({ item }): Cover[] => {
      if (item.catalogTitleId && !item.customTypeId && item.catalogTitle) {
        return [
          {
            id: item.id,
            catalogId: item.catalogTitleId,
            type: (
              item.type ?? item.catalogTitle.type
            ).toLowerCase() as MediaType,
            catalog: item.catalogTitle,
            item,
          },
        ];
      }
      // Titles typed in, when the creator passes them on: told apart by key.
      if (group.shareOwnTitles && ownSharable(item)) {
        return [
          {
            id: item.id,
            catalogId: comparisonKey(item),
            type: typeStringOf(item),
            catalog: { title: item.title!, posterUrl: null },
            item,
          },
        ];
      }
      return [];
    });
    if (!group.shareToken || shareable.length === 0) return [];
    const holds = has.holding(
      group.name,
      shareable.map((title) => title.catalogId),
      group.shareToken,
    );
    return [
      {
        token: group.shareToken,
        name: group.name,
        description: group.description ?? undefined,
        count: shareable.length,
        kind: group.kind ?? "recommendations",
        seriesOrder:
          group.kind === "series" ? (group.seriesOrder ?? "custom") : undefined,
        ranked: group.kind !== "series" && group.ranked ? true : undefined,
        imports: group.importCount,
        hearts: group._count.hearts,
        hearted: group.hearts.length > 0,
        basedOn: credit(group.shareToken),
        // Added means it follows this link; a same-named group with every title
        // from elsewhere is said apart, as "same titles as your ... group".
        added: Boolean(group.shareToken && has.following(group.shareToken)),
        sameName: holds
          ? undefined
          : has.sameName(
              group.name,
              shareable.map((title) => title.catalogId),
            ),
        identicalGroup:
          holds?.name ??
          has.identical(shareable.map((title) => title.catalogId)),
        includes: title ? matchedIn(shareable, title) : undefined,
        kinds: kindsOf(shareable),
        covers: shareable.slice(0, 5).map(({ id, catalog, item }) => ({
          id,
          title: catalog.title,
          posterUrl: posterFor(item, group.shareToken!),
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
  limit = 20,
  sort: GroupSort = "imports",
): Promise<GroupAnswer> {
  const viewer = await db.user.findUniqueOrThrow({
    where: { id: viewerId },
    select: { showSharedGroups: true },
  });
  if (!viewer.showSharedGroups) return { status: "off" };

  const all = await sharedEntries();
  const found = await db.group.findMany({
    where: {
      shareToken: { not: null, notIn: unlistedTokens(all) },
      userId: { not: viewerId },
      OR: [
        {
          memberships: {
            some: {
              item: { catalogTitleId: { not: null }, customTypeId: null },
            },
          },
        },
        // A group of titles typed in, passed on by its creator.
        {
          shareOwnTitles: true,
          memberships: {
            some: {
              item: { catalogTitleId: null, type: { not: "COLLECTION" } },
            },
          },
        },
      ],
    },
    orderBy: orderFor(sort),
    take: limit,
    include: {
      user: { select: { name: true, image: true } },
      _count: { select: { hearts: true } },
      hearts: { where: { userId: viewerId }, select: { userId: true } },
      memberships: { orderBy: LIST_ORDER, select: MEMBERSHIP_SELECT },
    },
  });
  const credit = creditFor(all, viewerId);
  return {
    status: "ok",
    groups: toHits(found, await addedCheck(viewerId), credit),
  };
}

/**
 * Shared groups that hold a title matching the words, for when the sources find
 * nothing: typed in by their creator, or in the catalogue. Only groups others
 * listed, as in the Group tab; never the viewer's own.
 */
export async function groupsWithTitle(
  viewerId: string,
  term: string,
  exact = false,
): Promise<GroupAnswer> {
  const viewer = await db.user.findUniqueOrThrow({
    where: { id: viewerId },
    select: { showSharedGroups: true },
  });
  if (!viewer.showSharedGroups) return { status: "off" };
  const letters = plain(term);
  // Three letters at least, so a pair doesn't match across two words.
  if (letters.length < 3) return { status: "ok", groups: [] };
  const like = "%" + letters + "%";
  // Exact match: the title is the typed words, compared as the page does.
  const typed = typedName(term);

  // Letters and digits only on both sides, so nothing in it is a wildcard.
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT DISTINCT g."id" FROM "Group" g
    JOIN "GroupMembership" m ON m."groupId" = g."id"
    JOIN "LibraryItem" i ON i."id" = m."itemId"
    LEFT JOIN "CatalogTitle" c ON c."id" = i."catalogTitleId"
    WHERE g."shareToken" IS NOT NULL
      AND g."userId" <> ${viewerId}
      AND (
        (c."id" IS NOT NULL AND i."customTypeId" IS NULL
          AND ${exact ? Prisma.sql`lower(btrim(regexp_replace(c."title", '[[:space:]]+', ' ', 'g'))) = ${typed}` : Prisma.sql`regexp_replace(lower(c."title"), '[^[:alnum:]]+', '', 'g') LIKE ${like}`})
        OR (c."id" IS NULL AND g."shareOwnTitles" AND i."title" IS NOT NULL
          AND i."type" <> 'COLLECTION'
          AND ${exact ? Prisma.sql`lower(btrim(regexp_replace(i."title", '[[:space:]]+', ' ', 'g'))) = ${typed}` : Prisma.sql`regexp_replace(lower(i."title"), '[^[:alnum:]]+', '', 'g') LIKE ${like}`})
      )
    LIMIT 100`;
  if (rows.length === 0) return { status: "ok", groups: [] };

  const all = await sharedEntries();
  const found = await db.group.findMany({
    where: {
      id: { in: rows.map((row) => row.id) },
      shareToken: { not: null, notIn: unlistedTokens(all) },
      userId: { not: viewerId },
    },
    orderBy: orderFor("imports"),
    take: 5,
    include: {
      user: { select: { name: true, image: true } },
      _count: { select: { hearts: true } },
      hearts: { where: { userId: viewerId }, select: { userId: true } },
      memberships: { orderBy: LIST_ORDER, select: MEMBERSHIP_SELECT },
    },
  });
  return {
    status: "ok",
    groups: toHits(
      found,
      await addedCheck(viewerId),
      creditFor(all, viewerId),
      term,
    ),
  };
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
