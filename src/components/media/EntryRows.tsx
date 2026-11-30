import type { Entry, MediaType } from "@/types/media";
import { EntryRow } from "./EntryRow";

export interface EntriesProps {
  type: MediaType;
  entries: Entry[];
  nextId?: string;
  /** Names the list, season or range for screen readers. */
  groupName: string;
  onToggle: (entryId: string) => void;
  onMark: (entries: Entry[], watched: boolean) => void;
}

export function EntryRows({ type, entries, nextId, onToggle }: EntriesProps) {
  return (
    <ul className="flex flex-col gap-1 pb-2">
      {entries.map((entry, index) => (
        <li key={entry.id} data-entry-id={entry.id}>
          <EntryRow
            type={type}
            entry={entry}
            previousId={entries[index - 1]?.id}
            followingId={entries[index + 1]?.id}
            isNext={entry.id === nextId}
            onToggle={() => onToggle(entry.id)}
          />
        </li>
      ))}
    </ul>
  );
}
