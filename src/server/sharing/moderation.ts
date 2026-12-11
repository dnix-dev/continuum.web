// Keeping what strangers see in order: reports on shared groups.
import { db } from "@/server/db";

/** Reports from this many people take a group out of the lists until reviewed. */
export const REPORTS_TO_HIDE = 3;

export const REPORT_REASONS = ["name", "picture", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** One report per person per group; a second one replaces the reason. */
export async function reportGroup(
  userId: string,
  token: string,
  reason: ReportReason,
): Promise<boolean> {
  const group = await db.group.findUnique({
    where: { shareToken: token },
    select: { id: true, userId: true },
  });
  if (!group || group.userId === userId) return false;
  await db.groupReport.upsert({
    where: {
      groupId_reporterId: { groupId: group.id, reporterId: userId },
    },
    create: { groupId: group.id, reporterId: userId, reason },
    update: { reason },
  });
  return true;
}
