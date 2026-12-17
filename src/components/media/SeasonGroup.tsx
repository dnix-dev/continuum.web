import { useState } from "react";
import { watchedCount } from "@/lib/ranges";
import { statusOf } from "@/lib/status";
import { Locked } from "@/components/ui/Locked";
import { AddEntry } from "./AddEntry";
import { DisclosureGroup } from "./DisclosureGroup";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { GroupedEntries } from "./GroupedEntries";
import { canMarkAll, MarkAllButton } from "./MarkAllButton";
import { HEADER_ACTION } from "./headerControls";

export function SeasonGroup({
  season,
  defaultOpen,
  latest,
  jumpId,
  ...props
}: Omit<EntriesProps, "groupName"> & {
  /** Lets the jump rail open this season. */
  jumpId?: string;
  season: number;
  defaultOpen: boolean;
  /** The newest season: its Add button stays in the list, not the header. */
  latest: boolean;
}) {
  const name = `Season ${season}`;
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
  const titleSkipped = editing?.titleSkipped ?? false;
  // Picking entries to delete: adding waits.
  const picking = Boolean(editing?.selection);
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
  // The open form is inset from the season's edges; the button already is.
  // Its own 12px above, and the form's 8px below is taken back, so the season's
  // 12px under it is the one gap at the foot.
  const addRow = (
    <Locked locked={picking}>
      {adding ? <div className="-mb-2 px-3 pt-3">{add}</div> : add}
    </Locked>
  );
  const markAll = canMarkAll(props.entries) && (
    <MarkAllButton
      {...props}
      responsive
      className={HEADER_ACTION}
      groupName={name}
    />
  );

  return (
    <DisclosureGroup
      title={
        <>
          <span className="max-[640px]:hidden">{name}</span>
          <span aria-hidden="true" className="min-[640px]:hidden">
            S{season}
          </span>
          <span className="sr-only min-[640px]:hidden">{name}</span>
        </>
      }
      headingLevel="h2"
      summary={watchedCount(props.entries, titleSkipped)}
      status={titleSkipped ? "done" : statusOf(props.entries)}
      defaultOpen={defaultOpen}
      jumpId={jumpId}
      // Older seasons keep their Add button in the header, beside Mark all.
      action={
        latest ? (
          markAll
        ) : (
          <div className="flex items-center gap-2">
            <Locked locked={picking}>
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
            </Locked>
            {markAll}
          </div>
        )
      }
      className="mt-2"
    >
      {newestFirst && addRow}
      <GroupedEntries {...props} groupName={name} />
      {!newestFirst && addRow}
    </DisclosureGroup>
  );
}
