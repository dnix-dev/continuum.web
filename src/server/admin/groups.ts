// What the admin page reads and does. Only what an account chose to share, with
// its owner's name and email: never a library, notes or progress.
import { db } from "@/server/db";
import { sharedEntries } from "@/server/sharing/originals";

const LIMIT = 100;

export type AdminGroup = {
  id: string;
  name: string;
  owner: { name: string; email: string };
  /** The link, while there is one. */
  token?: string;
  titles: number;
  imports: number;
  /** Why strangers don't see it in the lists, or that they do. */
  state: "listed" | "link" | "words" | "reports" | "hidden" | "off";
  hidden: boolean;
  /** One reason for each person who reported it. */
  reports: string[];
};

export async function adminGroups({
  reportedOnly,
  query,
}: {
  reportedOnly?: boolean;
  query?: string;
}): Promise<AdminGroup[]> {
  const match = query && { contains: query, mode: "insensitive" as const };
  const groups = await db.group.findMany({
    where: {
      ...(reportedOnly
        ? { reports: { some: {} } }
        : {
            // A hidden group stays here after its link ends, to be restored.
            AND: [
              {
                OR: [
                  { shareToken: { not: null } },
                  { hiddenByModerator: true },
                ],
              },
            ],
          }),
      ...(match && {
        OR: [
          { name: match },
          { user: { name: match } },
          { user: { email: match } },
        ],
      }),
    },
    orderBy: [{ sharedAt: { sort: "desc", nulls: "last" } }],
    take: LIMIT,
    select: {
      id: true,
      name: true,
      shareToken: true,
      importCount: true,
      hiddenByModerator: true,
      user: { select: { name: true, email: true } },
      reports: { select: { reason: true }, orderBy: { createdAt: "asc" } },
      _count: { select: { memberships: true } },
    },
  });
  const shared = await sharedEntries();
  return groups.map((group) => {
    const entry = group.shareToken ? shared.get(group.shareToken) : undefined;
    return {
      id: group.id,
      name: group.name,
      owner: group.user,
      token: group.shareToken ?? undefined,
      titles: group._count.memberships,
      imports: group.importCount,
      hidden: group.hiddenByModerator,
      reports: group.reports.map((report) => report.reason),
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
      listed: true,
    },
  });
}
