import { watchedCount } from "@/lib/ranges";
import { AddEntry } from "./AddEntry";
import { DisclosureGroup } from "./DisclosureGroup";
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

  return (
    <DisclosureGroup
      title={name}
      headingLevel="h2"
      summary={watchedCount(props.entries)}
      defaultOpen={defaultOpen}
      action={
        canMarkAll(props.entries) && (
          <MarkAllButton {...props} groupName={name} />
        )
      }
      className="rounded-lg bg-surface px-2 shadow-sm"
    >
      <GroupedEntries {...props} groupName={name} />
      <AddEntry
        type={props.type}
        season={season}
        entries={props.entries}
        groupName={name}
      />
    </DisclosureGroup>
  );
}
