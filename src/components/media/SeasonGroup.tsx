import { watchedCount } from "@/lib/ranges";
import { statusOf } from "@/lib/status";
import { AddEntry } from "./AddEntry";
import { DisclosureGroup } from "./DisclosureGroup";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { GroupedEntries } from "./GroupedEntries";
import { canMarkAll, MarkAllButton } from "./MarkAllButton";

export function SeasonGroup({
  season,
  defaultOpen,
  ...props
}: Omit<EntriesProps, "groupName"> & {
  season: number;
  defaultOpen: boolean;
}) {
  const name = `Season ${season}`;
  const newestFirst = useEntryEditing()?.newestFirst ?? false;
  // The button sits where the new episode will appear.
  const add = (
    <AddEntry
      type={props.type}
      season={season}
      entries={props.entries}
      groupName={name}
    />
  );

  return (
    <DisclosureGroup
      title={name}
      headingLevel="h2"
      summary={watchedCount(props.entries)}
      status={statusOf(props.entries)}
      defaultOpen={defaultOpen}
      action={
        canMarkAll(props.entries) && (
          <MarkAllButton {...props} groupName={name} />
        )
      }
      className="rounded-[20px] border border-border bg-surface px-3 shadow-sm"
    >
      {newestFirst && add}
      <GroupedEntries {...props} groupName={name} />
      {!newestFirst && add}
    </DisclosureGroup>
  );
}
