import { isMovieType } from "@/lib/entries";
import { AddEntry } from "./AddEntry";
import { AddMovie } from "./AddMovie";
import { RANGE_SIZE } from "@/lib/ranges";
import { MarkAllButton } from "./MarkAllButton";
import { SortButton } from "./SortButton";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { GroupedEntries } from "./GroupedEntries";

/** A single list, for anything not split into seasons. */
export function EntryList({
  heading,
  ...props
}: Omit<EntriesProps, "groupName"> & { heading: string }) {
  const newestFirst = useEntryEditing()?.newestFirst ?? false;
  // The button sits where the new entry will appear.
  const add = isMovieType(props.type) ? (
    <AddMovie entries={props.entries} groupName={heading} />
  ) : (
    <AddEntry type={props.type} entries={props.entries} groupName={heading} />
  );
  return (
    <section className="rounded-lg bg-surface p-2 shadow-sm">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 pl-2">
        <h2 className="font-semibold">{heading}</h2>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {props.entries.length > 1 && <SortButton groupName={heading} />}
          {/* Long lists have a button on each range instead. */}
          {props.entries.length <= RANGE_SIZE && (
            <MarkAllButton {...props} groupName={heading} />
          )}
        </div>
      </div>
      {newestFirst && add}
      <GroupedEntries {...props} groupName={heading} />
      {!newestFirst && add}
    </section>
  );
}
