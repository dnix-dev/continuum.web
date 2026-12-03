import { Button } from "@/components/ui/Button";
import { progressWords } from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";

/** A single movie already has its own toggle. */
export const canMarkAll = (entries: Entry[]) => entries.length > 1;

export function MarkAllButton({
  type,
  entries,
  groupName,
  short,
  onMark,
}: {
  type: MediaType;
  entries: Entry[];
  groupName: string;
  /** Drops "watched" where the header line is crowded. */
  short?: boolean;
  onMark: (entries: Entry[], watched: boolean) => void;
}) {
  if (!canMarkAll(entries)) return null;

  const complete = entries.every((entry) => entry.watched);
  const { done } = progressWords(type);
  const label = `Mark all ${complete ? `un${done}` : done}`;

  return (
    <Button
      variant="soft"
      className="min-h-10 rounded-[12px] px-3.5 text-sm font-semibold whitespace-nowrap focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      aria-label={`${label}: ${groupName}`}
      onClick={() => onMark(entries, !complete)}
    >
      {short ? (complete ? "Unmark all" : "Mark all") : label}
    </Button>
  );
}
