// What the admin page reads and does. Only what an account chose to share, with
// its owner's name and email: never a library, notes or progress.
import { groupIdsLoosely, userIdsLoosely } from "./looseMatch";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { pageOf, type Paged } from "@/server/admin/paging";
import { posterFor } from "@/server/sharing/posters";
import { ownSharable, typeStringOf } from "@/server/sharing/ownTitles";
import { sharedEntries } from "@/server/sharing/originals";
import type { MediaType } from "@/types/media";

export type AdminGroup = {
  id: string;
  name: string;
  owner: { name: string; email: string };
  /** The link, while there is one. */
  token?: string;
  titles: number;
  /** The first five titles from search, for the stacked posters. */
  covers: { id: string; title: string; type: MediaType; posterUrl?: string }[];
  imports: number;
  /** Why strangers don't see it in the lists, or that they do. */
  state: "listed" | "link" | "words" | "reports" | "hidden" | "off";
  hidden: boolean;
  /** One reason for each person who reported it. */
  reports: string[];
  /** When the latest of them was made. */
  reportedAt?: Date;
};

export type ReportSort = "latest" | "oldest";

export async function adminGroups({
  reportedOnly,
  query,
  page = 1,
  sort = "latest",
}: {
  reportedOnly?: boolean;
  /** For reported groups, by each one's latest report. */
  sort?: ReportSort;
  query?: string;
  page?: number;
}): Promise<Paged<AdminGroup>> {
  const match = query && { contains: query, mode: "insensitive" as const };
  const where = {
    ...(reportedOnly
      ? { reports: { some: {} } }
      : {
          // A hidden group stays here after its link ends, to be restored.
          AND: [
            {
              OR: [{ shareToken: { not: null } }, { hiddenByModerator: true }],
            },
          ],
        }),
    ...(match && {
      OR: [
        { name: match },
        { user: { name: match } },
        { user: { email: match } },
        { id: { in: await groupIdsLoosely(query ?? "") } },
        { userId: { in: await userIdsLoosely(query ?? "") } },
      ],
    }),
  } satisfies Prisma.GroupWhereInput;
  const { skip, take, ...paging } = pageOf(
    await db.group.count({ where }),
    page,
  );
  // A group can't be ordered by the date of its reports, so the reports are
  // grouped to pick the page, and the groups read in that order.
  const reported = reportedOnly
    ? (
        await db.groupReport.groupBy({
          by: ["groupId"],
          where: { group: where },
          _max: { createdAt: true },
          orderBy: [
            { _max: { createdAt: sort === "oldest" ? "asc" : "desc" } },
            { groupId: "asc" },
          ],
          skip,
          take,
        })
      ).map((row) => row.groupId)
    : undefined;
  const groups = await db.group.findMany({
    where: reported ? { id: { in: reported } } : where,
    // The id keeps the order the same from page to page. Reported groups are
    // already this page's, and are put in order below.
    ...(!reported && {
      orderBy: [{ sharedAt: { sort: "desc", nulls: "last" } }, { id: "asc" }],
      skip,
      take,
    }),
    select: {
      id: true,
      name: true,
      shareToken: true,
      importCount: true,
      hiddenByModerator: true,
      user: { select: { name: true, email: true } },
      reports: {
        select: { reason: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      },
      _count: { select: { memberships: true } },
      shareOwnTitles: true,
      memberships: {
        // Only what sharing shows: titles from search, and the ones typed in
        // when the group passes those on (picked below).
        where: {
          item: {
            OR: [
              { customTypeId: null, catalogTitleId: { not: null } },
              { catalogTitleId: null, type: { not: "COLLECTION" } },
            ],
          },
        },
        orderBy: { addedAt: "asc" },
        take: 30,
        select: {
          item: { include: { catalogTitle: true, customType: true } },
        },
      },
    },
  });
  if (reported) {
    groups.sort((a, b) => reported.indexOf(a.id) - reported.indexOf(b.id));
  }
  const shared = await sharedEntries();
  const items = groups.map((group): AdminGroup => {
    const entry = group.shareToken ? shared.get(group.shareToken) : undefined;
    return {
      id: group.id,
      name: group.name,
      owner: group.user,
      token: group.shareToken ?? undefined,
      titles: group._count.memberships,
      covers: group.memberships
        .flatMap(({ item }) => {
          const catalog = item.catalogTitle;
          if (!catalog) {
            // Typed in: shown to the moderator only when it goes out.
            if (!group.shareOwnTitles || !ownSharable(item)) return [];
            return {
              id: item.id,
              title: item.title!,
              type: typeStringOf(item),
              posterUrl: group.shareToken
                ? posterFor(item, group.shareToken)
                : (item.posterUrl ?? undefined),
            };
          }
          if (item.customTypeId) return [];
          return {
            id: item.id,
            title: catalog.title,
            type: (item.type ?? catalog.type).toLowerCase() as MediaType,
            // An upload is only served while there is a link.
            posterUrl: group.shareToken
              ? posterFor(item, group.shareToken)
              : (catalog.posterUrl ?? undefined),
          };
        })
        .slice(0, 5),
      imports: group.importCount,
      hidden: group.hiddenByModerator,
      reports: group.reports.map((report) => report.reason),
      reportedAt: group.reports.at(-1)?.createdAt,
      state: group.hiddenByModerator
        ? "hidden"
        : !entry
          ? "off"
          : entry.held === "words"
            ? "words"
            : entry.held === "reported"
              ? "reports"
              : entry.linkOnly
                ? "link"
                : "listed",
    };
  });
  return { items, ...paging };
}

/** Out of search and presets, or back in with its reports cleared. */
export async function setHidden(groupId: string, hidden: boolean) {
  await db.group.updateMany({
    where: { id: groupId },
    data: { hiddenByModerator: hidden },
  });
  if (!hidden) await dismissReports(groupId);
}

export async function dismissReports(groupId: string) {
  await db.groupReport.deleteMany({ where: { groupId } });
}

/** Kills the link, as if its owner had stopped sharing. Copies stay. */
export async function endLink(groupId: string) {
  await db.group.updateMany({
    where: { id: groupId },
    data: {
      shareToken: null,
      sharedAt: null,
      shareAddedEntries: false,
      shareSources: false,
      shareOwnTitles: false,
      listed: true,
    },
  });
}
