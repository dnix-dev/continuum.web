import { CoverStack } from "@/components/library/cover-stack";
import type { AdminGroup } from "@/server/admin/groups";
import { OpenGroup } from "./AdminGroupCard";
import { GroupMenu } from "./GroupMenu";
import { plural, reportLine, STATES } from "./groupText";

/** A list row, with the stacked covers of the app's list. */
export function AdminGroupRow({ group }: { group: AdminGroup }) {
  const reports = reportLine(group.reports);
  return (
    <li className="flex items-center gap-1 rounded-md border border-border bg-surface py-2 pr-1.5 pl-2.5 shadow-sm">
      <OpenGroup
        group={group}
        className="flex min-w-0 flex-1 items-center gap-3.5 rounded-sm outline-none focus-visible:shadow-(--shadow-add-focus)"
      >
        {/* A fixed width, so the names line up. */}
        <span className="flex w-[96px] shrink-0 justify-center">
          <CoverStack
            items={group.covers}
            className="h-14 w-10 rounded-sm [&:not(:first-child)]:-ml-[27px]"
          />
        </span>
        <span className="min-w-0 flex-1 break-words">
          <span className="block truncate text-[0.9375rem] font-semibold tracking-tight text-primary">
            {group.name}
          </span>
          <span className="block truncate text-[0.8125rem] text-secondary">
            {group.owner.name} · {group.owner.email}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-muted">
            <span className="rounded-full bg-hover px-2.5 py-0.5 text-[12px] font-semibold text-secondary">
              {STATES[group.state]}
            </span>
            {plural(group.titles, "title")} · {plural(group.imports, "import")}
          </span>
          {reports && (
            <span className="block text-[0.8125rem] text-danger">
              {reports}
            </span>
          )}
        </span>
      </OpenGroup>
      <GroupMenu group={group} />
    </li>
  );
}
