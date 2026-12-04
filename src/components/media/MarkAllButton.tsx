import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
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
  // While entries are picked to delete, there is nothing to mark.
  const selecting = Boolean(useEntryEditing()?.selection);
  if (!canMarkAll(entries) || selecting) return null;

  const complete = entries.every((entry) => entry.watched);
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
          <span className="max-[719px]:hidden">{label}</span>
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
