// Every shared group, as far as telling copies and repeats apart needs.
import type { SharedEntry } from "@/lib/originals";
import { db } from "@/server/db";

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
      user: { select: { name: true } },
      memberships: {
        select: {
          item: { select: { catalogTitleId: true, customTypeId: true } },
        },
      },
    },
  });
  return new Map(
    groups.map((group) => [
      group.shareToken!,
      {
        token: group.shareToken!,
        userId: group.userId,
        creator: group.user.name,
        linkOnly: !group.listed,
        sharedAt: group.sharedAt?.getTime() ?? 0,
        from: group.sourceToken ?? group.formerSourceToken ?? undefined,
        titles: group.memberships.flatMap(({ item }) =>
          item.catalogTitleId && !item.customTypeId ? item.catalogTitleId : [],
        ),
      },
    ]),
  );
}
