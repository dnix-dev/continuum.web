// The words an admin sees about a shared group.
import type { AdminGroup } from "@/server/admin/groups";

export const STATES: Record<AdminGroup["state"], string> = {
  listed: "Listed",
  link: "Link only",
  words: "Held: blocked word",
  reports: "Held: reports",
  hidden: "Hidden by you",
  off: "Not shared",
};

const REASONS: Record<string, string> = {
  name: "Offensive name or words",
  picture: "Inappropriate picture",
  other: "Something else",
};

export const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? "" : "s"}`;

/** "2 reports: Offensive name or words ×2", or nothing. */
export function reportLine(reports: string[]) {
  if (!reports.length) return;
  const counts = new Map<string, number>();
  for (const reason of reports) {
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  const reasons = [...counts]
    .map(([reason, n]) =>
      n > 1 ? `${REASONS[reason]} ×${n}` : REASONS[reason],
    )
    .join(", ");
  return `${plural(reports.length, "report")}: ${reasons}`;
}
