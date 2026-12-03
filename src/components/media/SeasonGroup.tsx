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
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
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
      season
      action={
        canMarkAll(props.entries) && (
          <MarkAllButton
            {...props}
            responsive
            // As tall as the list / grid switch and Newest first on a desktop.
            className="min-h-9 px-3 min-[720px]:min-h-12"
            groupName={name}
          />
        )
      }
      className="mt-1.5 rounded-[14px] border border-border bg-surface"
    >
      {newestFirst && add}
      <GroupedEntries {...props} groupName={name} />
      {!newestFirst && add}
    </DisclosureGroup>
  );
}
