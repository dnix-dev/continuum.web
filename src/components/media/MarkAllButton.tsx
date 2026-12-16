import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
import { isFinished } from "@/lib/status";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";

/** A single movie already has its own toggle. */
export const canMarkAll = (entries: Entry[]) => entries.length > 1;

export function MarkAllButton({
  type,
  entries,
  groupName,
  short,
  responsive,
  className,
  onMark,
}: {
  type: MediaType;
  entries: Entry[];
  groupName: string;
  /** Drops "watched" where the header line is crowded. */
  short?: boolean;
  /** Says the whole words on a desktop and "Mark all" on a phone. */
  responsive?: boolean;
  className?: string;
  onMark: (entries: Entry[], watched: boolean) => void;
}) {
  const editing = useEntryEditing();
  const selection = editing?.selection;
  if (!canMarkAll(entries)) return null;
  // While entries are picked to delete there is nothing to mark: a season's or
  // a range's button picks all of its entries, or lets them all go.
  if (selection) {
    if (!short && !responsive) return null;
    const every = entries.every((entry) => selection.picked.includes(entry.id));
    const ids = entries.map((entry) => entry.id);
    return (
      <Button
        variant="soft"
        // The same size as the bar's Select all, whatever the header gives Mark all.
        className="ml-2 min-h-10 px-3.5 text-sm whitespace-nowrap"
        aria-label={`${every ? "Deselect all" : "Select all"}: ${groupName}`}
        onClick={() => selection.setMany(ids, !every)}
      >
        {every ? "Deselect all" : "Select all"}
      </Button>
    );
  }

  // A skipped title is unskipped first.
  if (editing?.titleSkipped) return null;
  const complete = entries.every(isFinished);
  // All skipped: there is nothing to mark or unmark.
  if (complete && !entries.some((entry) => entry.watched)) return null;
  const { done } = progressWords(type);
  const label = `Mark all ${complete ? `un${done}` : done}`;

  return (
    <Button
      variant="soft"
      className={cn(
        "min-h-10 rounded-[12px] px-3.5 text-sm font-semibold whitespace-nowrap focus-visible:shadow-[0_0_0_3px_var(--ring)]",
        className,
      )}
      aria-label={`${label}: ${groupName}`}
      onClick={() => onMark(entries, !complete)}
    >
      {responsive ? (
        <>
          <span className="max-[720px]:hidden">{label}</span>
          <span className="min-[720px]:hidden">
            {complete ? "Unmark all" : "Mark all"}
          </span>
        </>
      ) : short ? (
        complete ? (
          "Unmark all"
        ) : (
          "Mark all"
        )
      ) : (
        label
      )}
    </Button>
  );
}
