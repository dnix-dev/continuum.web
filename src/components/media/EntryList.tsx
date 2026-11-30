import { isMovieType } from "@/lib/entries";
import { AddEntry } from "./AddEntry";
import { AddMovie } from "./AddMovie";
import { RANGE_SIZE } from "@/lib/ranges";
import { MarkAllButton } from "./MarkAllButton";
import { SortButton } from "./SortButton";
import type { EntriesProps } from "./EntryRows";
import { GroupedEntries } from "./GroupedEntries";

/** A single list, for anything not split into seasons. */
export function EntryList({
  heading,
  ...props
}: Omit<EntriesProps, "groupName"> & { heading: string }) {
  return (
    <section className="rounded-lg bg-surface p-2 shadow-sm">
      <div className="flex min-h-14 items-center justify-between gap-2 pl-2">
        <h2 className="font-semibold">{heading}</h2>
        {/* Long lists have a button on each range instead. */}
        {props.entries.length <= RANGE_SIZE ? (
          <MarkAllButton {...props} groupName={heading} />
        ) : (
          <SortButton groupName={heading} />
        )}
      </div>
      <GroupedEntries {...props} groupName={heading} />
      {isMovieType(props.type) ? (
        <AddMovie entries={props.entries} groupName={heading} />
      ) : (
        <AddEntry
          type={props.type}
          entries={props.entries}
          groupName={heading}
        />
      )}
    </section>
  );
}
