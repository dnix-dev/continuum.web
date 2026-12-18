// A shared group as someone else may see it: its titles and who shared it.
// Titles from search go out, with the posters the sharer set for them, and
// typed-in titles only when the sharer allows it. Progress and notes are never
// read here, nor are titles of a type the sharer made.
import type { MediaType } from "@/types/media";
import { basedOn } from "@/lib/originals";
import { db } from "@/server/db";
import { LIST_ORDER } from "@/server/library/listOps";
import { sharedEntries } from "@/server/sharing/originals";
import { posterFor } from "@/server/sharing/posters";
import { addedCheck } from "@/server/sharing/alreadyAdded";
import {
  holdingIds,
  keyOf,
  ownSharable,
  typeStringOf,
  viewerOwnKeys,
} from "@/server/sharing/ownTitles";
import {
  openNoteLink,
  shareableLink,
  type SharedSource,
} from "@/lib/sharedSource";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { hasPlaceholders } from "@/lib/noteTemplate";
import { ITEM_INCLUDE, toMediaItem } from "@/server/library/load";

export type SharedTitle = {
  id: string;
  title: string;
  type: MediaType;
  year?: number;
  posterUrl?: string;
  /** The viewer already tracks this title. */
  owned: boolean;
  /** Where the sharer watches or reads it, when they chose to share that. */
  source?: SharedSource;
  /** Typed in by the sharer, so a copy is a title of the viewer's own. */
  own?: boolean;
};

export type SharedGroup = {
  name: string;
  /** What the creator says about the group, if they wrote anything. */
  description?: string;
  /** Shown with rank numbers, in the group's order. */
  ranked: boolean;
  sharer: {
    name: string;
    /** Where the picture is: a drawing, a Google photo, or the sharer's upload. */
    picture?: { src: string };
  };
  titles: SharedTitle[];
  /** When the current link was made. */
  sharedAt?: number;
  /** What the creator says it is. */
  kind: "series" | "recommendations";
  /** How a series is ordered. */
  seriesOrder?: "release" | "timeline" | "custom";
  /** How many times it has been copied. */
  imports: number;
  /** How many people have hearted it: said aloud only from a few up. */
  hearts: number;
  /** The viewer has hearted it. */
  hearted: boolean;
  /** Whose group it began as a copy of: their name, or "your". */
  basedOn?: string;
  /** Followers are also offered the entries the sharer typed in. */
  addedEntries: boolean;
  /** The viewer has it already, so it can't be added again. */
  added: boolean;
  /** The viewer's group that holds it, to open from this page. */
  addedGroupId?: string;
  /**
   * Not added from this link, but a group of theirs has this name and every
   * one of its titles: nothing to add, and the group to open instead.
   */
  holdsGroup?: { id: string; name: string };
  /** A group of the viewer's with this name that lacks some of these titles. */
  sameName?: { name: string; fresh: number };
  /** Another group of the viewer's that holds every one of these titles. */
  identicalGroup?: string;
  /** The viewer is the one who shared it: there is nothing to add. */
  mine: boolean;
};

const PRIVATE_AVATAR = "/api/avatar";

/** Where a sharer's picture comes from: a drawing, a Google photo, or the upload. */
export function pictureOf(image: string | null, token: string) {
  if (image === null) return undefined;
  return {
    src: image.startsWith(PRIVATE_AVATAR)
      ? `/api/share/${token}/picture`
      : image,
  };
}

/** `null` when the link is unknown or has been stopped. */
export async function loadSharedGroup(
  token: string,
  viewerId?: string,
): Promise<SharedGroup | null> {
  if (!token) return null;
  const group = await db.group.findUnique({
    where: { shareToken: token },
    include: {
      user: { select: { name: true, image: true } },
      _count: { select: { hearts: true } },
      hearts: viewerId
        ? { where: { userId: viewerId }, select: { userId: true } }
        : false,
      memberships: {
        orderBy: LIST_ORDER,
        include: {
          item: {
            include: {
              catalogTitle: true,
              customType: true,
            },
          },
        },
      },
    },
  });
  if (!group) return null;

  const picture = pictureOf(group.user.image, token);

  // The viewer's own titles among these, to say which they already have.
  const have = new Set(
    viewerId
      ? (
          await db.libraryItem.findMany({
            where: {
              userId: viewerId,
              catalogTitleId: {
                in: group.memberships.flatMap(
                  ({ item }) => item.catalogTitleId ?? [],
                ),
              },
            },
            select: { catalogTitleId: true },
          })
        ).map((row) => row.catalogTitleId)
      : [],
  );

  // Each title's link, when the sharer passes that on.
  const links = new Map(
    group.shareSources
      ? group.memberships.flatMap(({ item }) => {
          const link = shareableLink({
            name: item.linkName ?? undefined,
            url: item.linkUrl ?? undefined,
          });
          return link ? [[item.id, link] as const] : [];
        })
      : [],
  );
  // A link follows the viewer's own progress in a title they have.
  const needsProgress = [...links.values()].some((link) =>
    hasPlaceholders(link.template),
  );
  const theirs = new Map(
    viewerId && needsProgress
      ? (
          await db.libraryItem.findMany({
            where: {
              userId: viewerId,
              catalogTitleId: {
                in: group.memberships.flatMap(
                  ({ item }) => item.catalogTitleId ?? [],
                ),
              },
            },
            include: ITEM_INCLUDE,
          })
        ).flatMap((record) =>
          record.catalogTitleId
            ? [[record.catalogTitleId, toMediaItem(record)] as const]
            : [],
        )
      : [],
  );
  const sourceOf = (
    item: (typeof group.memberships)[number]["item"],
  ): SharedSource | undefined => {
    const link = links.get(item.id);
    if (!link) return undefined;
    const mine = item.catalogTitleId
      ? theirs.get(item.catalogTitleId)
      : undefined;
    const entry = mine && (getContinueFrom(mine) ?? mine.entries.at(-1));
    const url = openNoteLink(link.template, entry);
    return url ? { label: link.label, url } : undefined;
  };

  // Titles typed in go out only when the creator switched that on; the viewer
  // has one when a title of theirs has the same name, type and year.
  const mineOwn =
    group.shareOwnTitles && viewerId
      ? await viewerOwnKeys(viewerId)
      : undefined;

  const titles = group.memberships.flatMap(({ item }): SharedTitle[] => {
    if (group.shareOwnTitles && ownSharable(item)) {
      return [
        {
          id: item.id,
          title: item.title!,
          type: typeStringOf(item),
          year: item.year ?? undefined,
          posterUrl: posterFor(item, token),
          owned: Boolean(mineOwn?.has(keyOf(item))),
          source: sourceOf(item),
          own: true,
        },
      ];
    }
    // Otherwise only titles that came from search; "Add your own" stay private.
    const catalog = item.catalogTitle;
    // A type the user made is theirs, so it stays private too.
    if (!catalog || item.customTypeId) return [];
    return [
      {
        id: item.id,
        title: catalog.title,
        type: (item.type ?? catalog.type).toLowerCase() as MediaType,
        year: catalog.year ?? undefined,
        // The sharer's poster if they set one, else the source's.
        posterUrl: posterFor(item, token),
        owned: have.has(item.catalogTitleId),
        source: sourceOf(item),
      },
    ];
  });

  const catalogIds = holdingIds(group.memberships, group.shareOwnTitles);
  const has =
    viewerId && group.userId !== viewerId
      ? await addedCheck(viewerId)
      : undefined;
  // Added means it follows this link. A group of theirs with the same name and
  // every title, from somewhere else, is said apart: it is not this group.
  const addedGroupId = has?.following(token);
  const holdsGroup = addedGroupId
    ? undefined
    : has?.holding(group.name, catalogIds, token);
  // Not added, but a group of theirs is alike: said on the page, as in search.
  const alike = addedGroupId || holdsGroup;
  const sameName = alike ? undefined : has?.sameName(group.name, catalogIds);
  const identicalGroup =
    alike || sameName ? undefined : has?.identical(catalogIds);

  const all = await sharedEntries();
  const entry = all.get(token);
  const origin = entry && basedOn(entry, all);

  return {
    name: group.name,
    description: group.description ?? undefined,
    ranked: group.ranked,
    addedEntries: group.shareAddedEntries,
    basedOn: origin && (origin.userId === viewerId ? "your" : origin.creator),
    sharer: { name: group.user.name, picture },
    titles,
    kind: group.kind ?? "recommendations",
    seriesOrder:
      group.kind === "series" ? (group.seriesOrder ?? "custom") : undefined,
    imports: group.importCount,
    hearts: group._count.hearts,
    hearted: Array.isArray(group.hearts) && group.hearts.length > 0,
    sharedAt: group.sharedAt?.getTime(),
    added: Boolean(addedGroupId),
    addedGroupId,
    holdsGroup,
    sameName,
    identicalGroup,
    mine: group.userId === viewerId,
  };
}

/** The sharer's own uploaded picture, while the group is shared. */
export async function sharedPicture(token: string) {
  if (!token) return null;
  const group = await db.group.findUnique({
    where: { shareToken: token },
    select: { user: { select: { avatar: { select: { data: true } } } } },
  });
  return group?.user.avatar?.data ?? null;
}
