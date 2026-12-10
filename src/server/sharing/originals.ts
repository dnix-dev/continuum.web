// Every shared group, as far as telling copies and repeats apart needs.
import { hasBlockedWord } from "@/lib/blockedWords";
import type { SharedEntry } from "@/lib/originals";
import { db } from "@/server/db";
import { REPORTS_TO_HIDE } from "@/server/sharing/moderation";

export async function sharedEntries(): Promise<Map<string, SharedEntry>> {
  const groups = await db.group.findMany({
    where: { shareToken: { not: null } },
    select: {
      shareToken: true,
      sharedAt: true,
      sourceToken: true,
      formerSourceToken: true,
      userId: true,
      listed: true,
      name: true,
      hiddenByModerator: true,
      shareAddedEntries: true,
      _count: { select: { reports: true } },
      user: { select: { name: true } },
      memberships: {
        select: {
          item: {
            select: {
              catalogTitleId: true,
              customTypeId: true,
              // Names typed in, which followers would be sent.
              entries: {
                where: { catalogEntryId: null, hidden: false },
                select: { title: true },
              },
            },
          },
        },
      },
    },
  });
  return new Map(
    groups.map((group) => {
      const words = [
        group.name,
        group.user.name,
        ...(group.shareAddedEntries
          ? group.memberships.flatMap(({ item }) =>
              item.entries.flatMap((entry) => entry.title ?? []),
            )
          : []),
      ];
      const held =
        group.hiddenByModerator || group._count.reports >= REPORTS_TO_HIDE
          ? ("reported" as const)
          : words.some(hasBlockedWord)
            ? ("words" as const)
            : undefined;
      return [
        group.shareToken!,
        {
          token: group.shareToken!,
          userId: group.userId,
          creator: group.user.name,
          held,
          linkOnly: !group.listed || Boolean(held),
          sharedAt: group.sharedAt?.getTime() ?? 0,
          from: group.sourceToken ?? group.formerSourceToken ?? undefined,
          titles: group.memberships.flatMap(({ item }) =>
            item.catalogTitleId && !item.customTypeId
              ? item.catalogTitleId
              : [],
          ),
        },
      ];
    }),
  );
}
