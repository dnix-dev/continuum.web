import type { MenuAction } from "@/components/ui/ActionMenu";
import { IconActions } from "@/components/ui/IconActions";
import { Locked } from "@/components/ui/Locked";
import { CheckIcon, SortIcon } from "@/components/ui/icons";
import { groupBySeason, listHeading, progressWords } from "@/lib/entries";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { EntriesViewToggle } from "./EntriesViewToggle";
import { SeasonGroup } from "./SeasonGroup";
import { SelectionBar } from "./EntrySelectBar";
import { SortButton } from "./SortButton";
import { HEADER_BUTTON, HEADER_TOGGLE } from "./headerControls";

/**
 * Every season in one card with its heading, in either order; the one you're
 * up to starts open.
 */
export function SeasonList({
  openSeason,
  ...props
}: Omit<EntriesProps, "groupName"> & { openSeason: number }) {
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
  const seasons = groupBySeason(props.entries);
  const latestSeason = Math.max(...seasons.map(([season]) => season));
  if (newestFirst) seasons.reverse();
  // With one season, the order that changes is its episodes'.
  const heading = seasons.length > 1 ? "Seasons" : listHeading(props.type);
  const count = seasons.length > 1 ? seasons.length : props.entries.length;
  const sortable = props.entries.length > 1;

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
    ...(props.entries.length > 1
      ? [
          {
            label: `Mark all ${complete ? `un${done}` : done}`,
            icon: <CheckIcon />,
            short: complete ? "Unwatch" : "Watched",
            onSelect: () => props.onMark(props.entries, !complete),
          },
        ]
      : []),
  ];

  return (
    <section className="rounded-[20px] border border-border bg-surface px-3 pt-3 pb-3 shadow-sm min-[720px]:px-4 min-[720px]:pb-4">
      {sortable && (
        <Locked
          locked={Boolean(editing?.selection)}
          className="flex min-h-10 items-center gap-2.5"
        >
          <h2 className="text-body font-bold">{heading}</h2>
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-hover px-2 text-xs font-semibold text-secondary">
            {count}
          </span>
          <div className="ml-auto flex items-center gap-2">
            {/* One choice for every season, so it sits once, beside the sort. */}
            <EntriesViewToggle
              total={props.entries.length}
              className={HEADER_TOGGLE}
            />
            <div className="max-[720px]:hidden">
              {/* As tall as the list / grid switch and the season buttons. */}
              <SortButton groupName={heading} className={HEADER_BUTTON} />
            </div>
          </div>
          {menu.length > 0 && (
            <div className="min-[720px]:hidden">
              <IconActions actions={menu} />
            </div>
          )}
        </Locked>
      )}
      <SelectionBar />
      {seasons.map(([season, entries]) => (
        <SeasonGroup
          {...props}
          key={season}
          season={season}
          entries={entries}
          defaultOpen={season === openSeason}
          latest={season === latestSeason}
        />
      ))}
    </section>
  );
}
