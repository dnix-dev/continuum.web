import { useRef, type ReactNode } from "react";
import type { MenuAction } from "@/components/ui/ActionMenu";
import { IconActions } from "@/components/ui/IconActions";
import { Locked } from "@/components/ui/Locked";
import { CheckIcon, SortIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { groupBySeason, listHeading, progressWords } from "@/lib/entries";
import type { JumpItem } from "@/lib/jumpStops";
import { finishedCount, statusOf } from "@/lib/status";
import { RANGE_SIZE } from "@/lib/ranges";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { EntriesViewToggle } from "./EntriesViewToggle";
import { JumpRail } from "./JumpRail";
import { SeasonGroup } from "./SeasonGroup";
import { SelectionBar } from "./EntrySelectBar";
import { SortButton } from "./SortButton";
import { HEADER_BUTTON, HEADER_MARK, HEADER_TOGGLE } from "./headerControls";

/**
 * Every season in one card with its heading, in either order; the one you're
 * up to starts open.
 */
export function SeasonList({
  openSeason,
  notice,
  ...props
}: Omit<EntriesProps, "groupName"> & {
  openSeason: number;
  /** Sits under the card's header, over the seasons. */
  notice?: ReactNode;
}) {
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
  const seasons = groupBySeason(props.entries);
  const latestSeason = Math.max(...seasons.map(([season]) => season));
  if (newestFirst) seasons.reverse();
  // With one season, the order that changes is its episodes'.
  const heading = seasons.length > 1 ? "Seasons" : listHeading(props.type);
  const count = seasons.length > 1 ? seasons.length : props.entries.length;
  const sortable = props.entries.length > 1;
  // Marking everything is offered for several seasons or several batches of
  // episodes; one season in one batch has nothing to mark across.
  const markAll = seasons.length > 1 || props.entries.length > RANGE_SIZE;

  // On a phone the sort moves into the card's own menu, with marking them all.
  const complete = props.entries.every((entry) => entry.watched);
  const { done } = progressWords(props.type);
  const menu: MenuAction[] = [
    ...(sortable && editing
      ? [
          {
            label: newestFirst ? "Show oldest first" : "Show newest first",
            icon: <SortIcon />,
            onSelect: editing.toggleSort,
          },
        ]
      : []),
    ...(markAll
      ? [
          {
            label: `Mark all ${complete ? `un${done}` : done}`,
            icon: <CheckIcon />,
            short: complete ? "Unwatch" : "Watched",
            tip: complete
              ? `Mark all as un${done}`
              : `Mark all the remaining as ${done}`,
            onSelect: () => props.onMark(props.entries, !complete),
          },
        ]
      : []),
  ];

  const sortActions = menu.filter((action) => !action.short);

  // One dot for each season, in the order shown.
  const titleSkipped = editing?.titleSkipped ?? false;
  const stops: JumpItem[] = seasons.map(([season, entries]) => ({
    id: `season-${season}`,
    label: `Season ${season}`,
    done: titleSkipped ? entries.length : finishedCount(entries),
    total: entries.length,
    status: titleSkipped ? "done" : statusOf(entries),
    next: entries.some((entry) => entry.id === props.nextId),
  }));
  const section = useRef<HTMLElement>(null);

  return (
    <section
      ref={section}
      className={cn(
        "relative rounded-[20px] border border-border bg-surface px-3 pt-3 pb-3 shadow-sm min-[720px]:px-4 min-[720px]:pb-4",
        // Room for the dots down the edge.
      )}
    >
      <JumpRail
        items={stops}
        scope={section}
        noun="seasons"
        verb={done}
        order={newestFirst ? "newest" : "oldest"}
      />
      {sortable && (
        <Locked
          locked={Boolean(editing?.selection)}
          className="flex min-h-10 items-center gap-2.5"
        >
          <h2 className="text-body font-bold">{heading}</h2>
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-hover px-2 text-xs font-semibold text-secondary">
            {count}
          </span>
          {/* Sort, then the list / grid switch, then Mark all, at every width. */}
          <div className="ml-auto flex items-center gap-2">
            <div className="max-[719.98px]:hidden">
              <SortButton groupName={heading} className={HEADER_BUTTON} />
            </div>
            {sortActions.length > 0 && (
              <div className="min-[720px]:hidden">
                <IconActions actions={sortActions} />
              </div>
            )}
            {/* One choice for every season, so it sits once. */}
            <EntriesViewToggle
              total={props.entries.length}
              className={HEADER_TOGGLE}
            />
            {markAll && (
              <IconActions
                actions={menu.filter((action) => action.short)}
                buttonClassName={HEADER_MARK}
              />
            )}
          </div>
        </Locked>
      )}
      {notice && (
        <Locked locked={Boolean(editing?.selection)} className="py-2.5">
          {notice}
        </Locked>
      )}
      <SelectionBar />
      {seasons.map(([season, entries]) => (
        <SeasonGroup
          {...props}
          key={season}
          jumpId={`season-${season}`}
          season={season}
          entries={entries}
          defaultOpen={season === openSeason}
          latest={season === latestSeason}
        />
      ))}
    </section>
  );
}
