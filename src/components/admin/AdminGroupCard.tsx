import Link from "next/link";
import { GroupActions } from "@/components/admin/GroupActions";
import type { AdminGroup } from "@/server/admin/groups";

const STATES: Record<AdminGroup["state"], string> = {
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

/** "Offensive name or words ×2, Something else" */
function reasons(reports: string[]) {
  const counts = new Map<string, number>();
  for (const reason of reports) {
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  return [...counts]
    .map(([reason, n]) =>
      n > 1 ? `${REASONS[reason]} ×${n}` : REASONS[reason],
    )
    .join(", ");
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function AdminGroupCard({ group }: { group: AdminGroup }) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="min-w-0 break-words">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="min-w-0 text-body font-semibold text-primary">
            {group.name}
          </h2>
          <span className="rounded-full bg-hover px-2.5 py-0.5 text-[12px] font-semibold text-secondary">
            {STATES[group.state]}
          </span>
        </div>
        <p className="mt-1 text-[13px] text-secondary">
          {group.owner.name} · {group.owner.email}
        </p>
        <p className="text-[13px] text-muted">
          {plural(group.titles, "title")} · imported{" "}
          {plural(group.imports, "time")}
          {group.token && (
            <>
              {" · "}
              <Link
                href={`/share/${group.token}`}
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                View
              </Link>
            </>
          )}
        </p>
        {group.reports.length > 0 && (
          <p className="mt-1 text-[13px] text-danger">
            {plural(group.reports.length, "report")}: {reasons(group.reports)}
          </p>
        )}
      </div>
      <GroupActions
        id={group.id}
        name={group.name}
        hidden={group.hidden}
        reported={group.reports.length > 0}
        linked={Boolean(group.token)}
      />
    </li>
  );
}
