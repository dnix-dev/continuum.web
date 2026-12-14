import type { MenuAction } from "@/components/ui/ActionMenu";
import { IconActions } from "@/components/ui/IconActions";
import { Locked } from "@/components/ui/Locked";
import { CheckIcon, SortIcon } from "@/components/ui/icons";
import { isMovieType, progressWords } from "@/lib/entries";
import { RANGE_SIZE } from "@/lib/ranges";
import { EntriesViewToggle, FilmsViewToggle } from "./EntriesViewToggle";
import { AddEntry } from "./AddEntry";
import { AddToCollection } from "./AddToCollection";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { GroupedEntries } from "./GroupedEntries";
import { canMarkAll, MarkAllButton } from "./MarkAllButton";
import { SelectionBar } from "./EntrySelectBar";
import { SortButton } from "./SortButton";
import { HEADER_BUTTON, HEADER_TOGGLE } from "./headerControls";

/** A single list, for anything not split into seasons. */
export function EntryList({
  heading,
  ...props
}: Omit<EntriesProps, "groupName"> & { heading: string }) {
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
  // Picking entries to delete: the other controls wait.
  const picking = Boolean(editing?.selection);
  const { entries, type, onMark } = props;
  // The button sits where the new entry will appear.
  const add = isMovieType(type) ? (
    <AddToCollection />
  ) : (
    <AddEntry type={type} entries={entries} groupName={heading} />
  );
  const sortable = entries.length > 1;
  // Films are named rather than numbered, so they have no grid.
  const gridable = sortable && !isMovieType(type);
  // Long lists have a button on each range instead.
  const markable = entries.length <= RANGE_SIZE && canMarkAll(entries);

  // On a phone the two buttons move into the card's own menu.
  const complete = entries.every((entry) => entry.watched);
  const { done } = progressWords(type);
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
    ...(markable
      ? [
          {
            label: `Mark all ${complete ? `un${done}` : done}`,
            icon: <CheckIcon />,
            short: complete ? "Unwatch" : "Watched",
            onSelect: () => onMark(entries, !complete),
          },
        ]
      : []),
  ];

  // A movie's one release is a card of its own, with no list round it.
  if (type === "movie") {
    return (
      <section aria-label={heading}>
        <GroupedEntries {...props} groupName={heading} />
      </section>
    );
  }

  return (
    <section className="rounded-[20px] border border-border bg-surface px-3 pt-3.5 pb-3.5 shadow-sm min-[720px]:px-4 min-[720px]:pb-4">
      <Locked
        locked={picking}
        className="flex min-h-10 items-center gap-2.5 px-1 pb-3"
      >
        <h2 className="text-body font-bold">{heading}</h2>
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-hover px-2 text-xs font-semibold text-secondary">
          {entries.length}
        </span>
        <div className="ml-auto flex items-center gap-2">
          {gridable && (
            <EntriesViewToggle
              total={entries.length}
              className={HEADER_TOGGLE}
            />
          )}
          {type === "collection" && (
            <FilmsViewToggle className={HEADER_TOGGLE} />
          )}
          <div className="flex items-center gap-2 max-[720px]:hidden">
            {/* As tall as the list / grid switch beside them, and the menu button. */}
            {sortable && (
              <SortButton groupName={heading} className={HEADER_BUTTON} />
            )}
            {markable && (
              <MarkAllButton
                {...props}
                groupName={heading}
                className={HEADER_BUTTON}
              />
            )}
          </div>
        </div>
        {menu.length > 0 && (
          <div className="min-[720px]:hidden">
            <IconActions actions={menu} />
          </div>
        )}
      </Locked>
      <SelectionBar />
      {newestFirst && <Locked locked={picking}>{add}</Locked>}
      <GroupedEntries {...props} groupName={heading} />
      {!newestFirst && <Locked locked={picking}>{add}</Locked>}
    </section>
  );
}
