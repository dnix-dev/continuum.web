import Link from "next/link";
import { EyeIcon, FlagIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { AdminGroup } from "@/server/admin/groups";
import { GroupMenu } from "./GroupMenu";
import { GroupThumb } from "./GroupThumb";
import { plural, reportLine, STATES } from "./groupText";
import { LOCALE } from "@/lib/locale";

/** A list row: the covers, whose group it is, and what can be done. */
export function AdminGroupRow({ group }: { group: AdminGroup }) {
  const reports = reportLine(group.reports);
  const listed = group.state === "listed";
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-3 rounded-[20px] border border-border bg-surface px-3.5 py-4 min-[900px]:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-[18px] sm:px-[18px]">
      <GroupThumb covers={group.covers} />
      <div className="min-w-0 break-words">
        <h2 className="text-[16.5px] leading-6 font-bold text-primary">
          {group.name}
        </h2>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13.5px] text-secondary">
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-(--soft2) text-[11px] font-bold text-(--accent-strong) uppercase"
          >
            {group.owner.name.charAt(0)}
          </span>
          <span className="min-w-0 break-all">{group.owner.name}</span>
          <span aria-hidden="true" className="text-muted">
            ·
          </span>
          <span className="min-w-0 break-all">{group.owner.email}</span>
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[13px] text-secondary">
          <span
            className={cn(
              "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-semibold",
              listed
                ? "bg-(--soft2) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]"
                : "bg-hover text-secondary",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                listed ? "bg-accent" : "bg-(--field-border)",
              )}
            />
            {STATES[group.state]}
          </span>
          <span>
            {plural(group.titles, "title")} · {plural(group.imports, "import")}
          </span>
          {reports && (
            <span className="inline-flex min-h-[26px] items-center gap-1.5 rounded-[9px] bg-danger/10 px-2.5 py-0.5 text-[12.5px] font-semibold text-danger [&_svg]:size-3.5 [&_svg]:shrink-0">
              <FlagIcon />
              {reports}
            </span>
          )}
          {group.reportedAt && (
            <span className="text-muted">
              Reported{" "}
              <time dateTime={group.reportedAt.toISOString()}>
                {group.reportedAt.toLocaleDateString(LOCALE, {
                  dateStyle: "medium",
                })}
              </time>
            </span>
          )}
        </div>
      </div>
      <div className="[grid-column:1/-1] flex items-center justify-end gap-2 min-[640px]:[grid-column:2] min-[640px]:justify-start min-[900px]:[grid-column:3]">
        {group.token && (
          <Link
            href={`/share/${group.token}`}
            aria-label={`Review ${group.name}`}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-hover px-5 text-[14px] font-semibold text-primary hover:bg-selected min-[640px]:h-10 min-[640px]:flex-none [&_svg]:size-4"
          >
            <EyeIcon />
            Review
          </Link>
        )}
        <GroupMenu
          group={group}
          className="size-12 bg-hover min-[640px]:size-10"
        />
      </div>
    </li>
  );
}
