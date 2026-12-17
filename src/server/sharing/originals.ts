// Every shared group, as far as telling copies and repeats apart needs.
import { hasBlockedWord } from "@/lib/blockedWords";
import type { SharedEntry } from "@/lib/originals";
import { db } from "@/server/db";
import { REPORTS_TO_HIDE } from "@/server/sharing/moderation";
import { holdingIds, ownSharable } from "@/server/sharing/ownTitles";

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
      kind: true,
      name: true,
      hiddenByModerator: true,
      shareAddedEntries: true,
      shareOwnTitles: true,
      _count: { select: { reports: true } },
      user: { select: { name: true } },
      memberships: {
        select: {
          item: {
            select: {
              catalogTitleId: true,
              customTypeId: true,
              type: true,
              title: true,
              year: true,
              customType: { select: { name: true } },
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
        // Titles typed in by hand, when they go out with the group.
        ...(group.shareOwnTitles
          ? group.memberships.flatMap(({ item }) =>
              ownSharable(item)
                ? [item.title ?? [], item.customType?.name ?? []].flat()
                : [],
            )
          : []),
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
          kind: group.kind ?? undefined,
          from: group.sourceToken ?? group.formerSourceToken ?? undefined,
          // From search by id, and the typed-in ones that go out by key, so two
          // groups that differ only there are not taken for repeats.
          titles: holdingIds(group.memberships, group.shareOwnTitles),
        },
      ];
    }),
  );
}

const KEEP_MS = 60_000;
let kept: { at: number; all: ReturnType<typeof sharedEntries> } | undefined;

/**
 * The same, up to a minute old, for opening the app, where it only words the
 * notices on a person's own groups. Never for deciding what others are shown:
 * search, shared pages and Admin read it fresh.
 *
 * `own` are the reader's links. One that isn't there yet was only just made, so
 * everything is read again.
 */
export async function recentSharedEntries(own: string[]) {
  if (kept && Date.now() - kept.at < KEEP_MS) {
    const all = await kept.all;
    if (own.every((token) => all.has(token))) return all;
  }
  const read = { at: Date.now(), all: sharedEntries() };
  kept = read;
  // A failure isn't kept.
  read.all.catch(() => {
    if (kept === read) kept = undefined;
  });
  return read.all;
}
