import type { MenuAction } from "@/components/ui/ActionMenu";
import { IconActions } from "@/components/ui/IconActions";
import { CheckIcon, SortIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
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

/** A single list, for anything not split into seasons. */
export function EntryList({
  heading,
  ...props
}: Omit<EntriesProps, "groupName"> & { heading: string }) {
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
  const { entries, type, onMark } = props;
  // The button sits where the new entry will appear. A single movie has no
  // other films to add; a collection does.
  const add =
    type === "movie" ? null : isMovieType(type) ? (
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

  // A movie's page keeps this row only while it has a control to show.
  const showHeader =
    type !== "movie" || gridable || sortable || markable || menu.length > 0;
  // A movie's whole card lights up on hover, as one link to the film.
  const movieCard = type === "movie";

  return (
    <section
      className={cn(
        "rounded-[20px] border border-border bg-surface px-3 pt-3.5 pb-3.5 shadow-sm transition-colors duration-(--dur-fast) ease-(--ease) min-[720px]:px-4 min-[720px]:pb-4",
        // A watched film's card carries the hover colour all the time. An
        // unwatched one lifts with the library list's card shadow on hover.
        movieCard &&
          (complete
            ? "bg-accent-soft"
            : "transition-shadow hover:shadow-(--shadow-category-hover)"),
      )}
    >
      {showHeader && (
        <div className="flex min-h-10 items-center gap-2.5 px-1 pb-3">
          {/* A single movie's page has no need to name its one release. */}
          {type !== "movie" && (
            <>
              <h2 className="text-[17px] font-bold">{heading}</h2>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-hover px-2 text-xs font-semibold text-secondary">
                {entries.length}
              </span>
            </>
          )}
          <div className="ml-auto flex items-center gap-2">
            {gridable && <EntriesViewToggle total={entries.length} />}
            {type === "collection" && <FilmsViewToggle />}
            <div className="flex items-center gap-2 max-[720px]:hidden">
              {/* As tall as the list / grid switch beside them. */}
              {sortable && (
                <SortButton groupName={heading} className="min-h-12" />
              )}
              {markable && (
                <MarkAllButton
                  {...props}
                  groupName={heading}
                  className="min-h-12"
                />
              )}
            </div>
          </div>
          {menu.length > 0 && (
            <div className="min-[720px]:hidden">
              <IconActions actions={menu} />
            </div>
          )}
        </div>
      )}
      <SelectionBar />
      {newestFirst && add}
      <GroupedEntries {...props} groupName={heading} />
      {!newestFirst && add}
    </section>
  );
}
