import { useRef, type ReactNode } from "react";
import type { MenuAction } from "@/components/ui/ActionMenu";
import { IconActions } from "@/components/ui/IconActions";
import { Locked } from "@/components/ui/Locked";
import { CheckIcon, SortIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { isMovieType, progressWords } from "@/lib/entries";
import { filmStops } from "@/lib/jumpStops";
import { typeInfo } from "@/lib/mediaTypes";
import { RANGE_SIZE } from "@/lib/ranges";
import { EntriesViewToggle, FilmsViewToggle } from "./EntriesViewToggle";
import { AddEntry } from "./AddEntry";
import { AddToCollection } from "./AddToCollection";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { GroupedEntries } from "./GroupedEntries";
import { JumpRail } from "./JumpRail";
import { canMarkAll, MarkAllButton } from "./MarkAllButton";
import { SelectionBar } from "./EntrySelectBar";
import { SortButton } from "./SortButton";
import { HEADER_BUTTON, HEADER_MARK, HEADER_TOGGLE } from "./headerControls";

/** A single list, for anything not split into seasons. */
export function EntryList({
  heading,
  notice,
  ...props
}: Omit<EntriesProps, "groupName"> & {
  heading: string;
  /** Sits under the card's header, over the list, whichever way it's sorted. */
  notice?: ReactNode;
}) {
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
  // Series, anime and anything read (comics, novels) offer the check + "Watched"
  // or "Read" button only with several batches to open; one batch has nothing
  // to mark across. A short reading list keeps its plain Mark all button.
  const series = type === "series" || type === "anime";
  const reading = typeInfo(type).unit === "chapter";
  const batched = entries.length > RANGE_SIZE;
  const compactMark = series || (reading && batched);
  const markable = series
    ? batched
    : reading
      ? batched || canMarkAll(entries)
      : !batched && canMarkAll(entries);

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
            short: reading
              ? complete
                ? "Unread"
                : "Read"
              : complete
                ? "Unwatch"
                : "Watched",
            tip: complete
              ? `Mark all as un${done}`
              : `Mark all the remaining as ${done}`,
            onSelect: () => onMark(entries, !complete),
          },
        ]
      : []),
  ];

  const sortActions = menu.filter((action) => !action.short);
  const markActions = menu.filter((action) => action.short);

  // A collection's films: a dot for each, in the order shown.
  const section = useRef<HTMLElement>(null);
  const stops =
    type === "collection"
      ? filmStops(newestFirst ? entries.toReversed() : entries, props.nextId)
      : [];

  // A movie's one release is a card of its own, with no list round it.
  if (type === "movie") {
    return (
      <section aria-label={heading}>
        <GroupedEntries {...props} groupName={heading} />
      </section>
    );
  }

  return (
    <section
      ref={section}
      className={cn(
        "relative rounded-[20px] border border-border bg-surface px-3 pt-3.5 pb-3.5 shadow-sm min-[720px]:px-4 min-[720px]:pb-4",
        // Room for the dots down the edge.
      )}
    >
      <JumpRail
        items={stops}
        scope={section}
        noun="films"
        verb={done}
        order={newestFirst ? "newest" : "oldest"}
      />
      <Locked
        locked={picking}
        className="flex min-h-10 items-center gap-2.5 px-1 pb-3"
      >
        <h2 className="text-body font-bold">{heading}</h2>
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-hover px-2 text-xs font-semibold text-secondary">
          {entries.length}
        </span>
        {/* Sort, then the list / grid switch, then Mark all, at every width. */}
        <div className="ml-auto flex items-center gap-2">
          {sortable && (
            <div className="max-[719.98px]:hidden">
              <SortButton groupName={heading} className={HEADER_BUTTON} />
            </div>
          )}
          {sortActions.length > 0 && (
            <div className="min-[720px]:hidden">
              <IconActions actions={sortActions} />
            </div>
          )}
          {gridable && (
            <EntriesViewToggle
              total={entries.length}
              className={HEADER_TOGGLE}
            />
          )}
          {type === "collection" && (
            <FilmsViewToggle className={HEADER_TOGGLE} />
          )}
          {markable && compactMark && (
            <IconActions actions={markActions} buttonClassName={HEADER_MARK} />
          )}
          {markable && !compactMark && (
            <>
              <div className="min-[720px]:hidden">
                <IconActions actions={markActions} />
              </div>
              <div className="max-[719.98px]:hidden">
                <MarkAllButton
                  {...props}
                  groupName={heading}
                  className={HEADER_BUTTON}
                />
              </div>
            </>
          )}
        </div>
      </Locked>
      {notice && (
        // Even gaps: the header gives 12px above, and the list brings its own
        // padding below (16px on a phone, 6px from 720px up).
        <Locked locked={picking} className="pt-0.5 min-[720px]:pb-2">
          {notice}
        </Locked>
      )}
      <SelectionBar />
      {newestFirst && <Locked locked={picking}>{add}</Locked>}
      <GroupedEntries {...props} groupName={heading} rail />
      {!newestFirst && <Locked locked={picking}>{add}</Locked>}
    </section>
  );
}
