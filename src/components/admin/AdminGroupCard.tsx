import Link from "next/link";
import type { ReactNode } from "react";
import { DeckCover } from "@/components/shared-groups/DeckCover";
import { LayersIcon } from "@/components/ui/icons";
import type { AdminGroup } from "@/server/admin/groups";
import { GroupMenu } from "./GroupMenu";
import { plural, reportLine, STATES } from "./groupText";

/** Opens the shared page, where there is a link to open. */
export function OpenGroup({
  group,
  className,
  children,
}: {
  group: AdminGroup;
  className: string;
  children: ReactNode;
}) {
  return group.token ? (
    <Link
      href={`/share/${group.token}`}
      aria-label={`View ${group.name}`}
      className={className}
    >
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

/** A grid card, drawn as the app's Groups page draws one. */
export function AdminGroupCard({ group }: { group: AdminGroup }) {
  const reports = reportLine(group.reports);
  return (
    <li className="min-w-0">
      <OpenGroup
        group={group}
        className="group block rounded-lg outline-none focus-visible:shadow-(--shadow-add-focus)"
      >
        <span className="relative block">
          <DeckCover covers={group.covers} />
          {group.titles > 1 && (
            <span
              aria-hidden="true"
              className="absolute top-[9px] right-[9px] z-10 inline-flex h-[26px] items-center gap-1 rounded-full bg-(--deck-badge) px-[9px] text-xs font-bold text-(--lightbox-fg) backdrop-blur-[4px] [&_svg]:size-[13px]"
            >
              <LayersIcon />
              {group.titles}
            </span>
          )}
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-2 z-10 inline-flex h-[26px] max-w-[calc(100%-16px)] items-center rounded-full bg-(--pill-bg-solid) px-2.5 text-xs font-bold whitespace-nowrap text-(--pill-ink) shadow-(--shadow-deck-pill)"
          >
            {STATES[group.state]}
          </span>
        </span>
      </OpenGroup>
      <div className="mt-2.5 flex items-start gap-1 pl-0.5">
        <div className="min-w-0 flex-1 break-words">
          <h2 className="line-clamp-2 text-[14.5px] leading-5 font-semibold text-primary">
            {group.name}
          </h2>
          <p className="truncate text-[12.5px] text-secondary">
            {group.owner.name}
          </p>
          <p className="truncate text-[12.5px] text-muted">
            {group.owner.email}
          </p>
          <p className="text-[12.5px] text-muted">
            {plural(group.titles, "title")} · {plural(group.imports, "import")}
          </p>
          <span className="sr-only">{STATES[group.state]}</span>
          {reports && <p className="text-[12.5px] text-danger">{reports}</p>}
        </div>
        <GroupMenu group={group} />
      </div>
    </li>
  );
}
