import { useState } from "react";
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
  latest,
  ...props
}: Omit<EntriesProps, "groupName"> & {
  season: number;
  defaultOpen: boolean;
  /** The newest season: its Add button stays in the list, not the header. */
  latest: boolean;
}) {
  const name = `Season ${season}`;
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
  const [adding, setAdding] = useState(false);
  // A new form starts clean each time it opens.
  const [session, setSession] = useState(0);
  const openForm = (next: boolean) => {
    if (next) setSession((count) => count + 1);
    setAdding(next);
  };
  // The form sits where the new episode will appear.
  const add = (
    <AddEntry
      key={session}
      part={latest ? "both" : "form"}
      type={props.type}
      season={season}
      entries={props.entries}
      groupName={name}
      open={adding}
      onOpenChange={openForm}
    />
  );
  const markAll = canMarkAll(props.entries) && (
    <MarkAllButton
      {...props}
      responsive
      // As tall as the list / grid switch and Newest first on a desktop.
      className="min-h-9 px-3 min-[720px]:min-h-12"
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
      // Older seasons keep their Add button in the header, beside Mark all.
      action={
        latest ? (
          markAll
        ) : (
          <div className="flex items-center gap-2">
            <AddEntry
              part="trigger"
              compact
              type={props.type}
              season={season}
              entries={props.entries}
              groupName={name}
              open={adding}
              onOpenChange={openForm}
            />
            {markAll}
          </div>
        )
      }
      reserve={latest ? undefined : "pr-56 min-[720px]:pr-[26rem]"}
      className="mt-1.5 rounded-[14px] border border-border bg-surface"
    >
      {newestFirst && add}
      <GroupedEntries {...props} groupName={name} />
      {!newestFirst && add}
    </DisclosureGroup>
  );
}
