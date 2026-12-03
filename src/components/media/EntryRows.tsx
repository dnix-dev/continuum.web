import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/cn";
import { rowTitle } from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";
import { EntryRow } from "./EntryRow";
import { useEntryEditing } from "./EntryEditing";
import { useFilmPosters } from "./useFilmPosters";

export interface EntriesProps {
  type: MediaType;
  entries: Entry[];
  nextId?: string;
  /** Names the list, season or range for screen readers. */
  groupName: string;
  onToggle: (entryId: string) => void;
  onMark: (entries: Entry[], watched: boolean) => void;
}

export function EntryRows({
  type,
  entries,
  nextId,
  onToggle,
  tiles = false,
}: EntriesProps & {
  /** A collection's films as a grid of tiles rather than a list. */
  tiles?: boolean;
}) {
  // A collection's films show their own posters; other rows have none.
  const posters = useFilmPosters(
    type === "collection"
      ? entries.flatMap((entry) => (entry.tmdbId ? [entry.tmdbId] : []))
      : [],
  );
  // Unmarking a film from a finished collection is asked about first.
  const all = useEntryEditing()?.all ?? entries;
  const finished =
    type === "collection" && all.length > 0 && all.every((e) => e.watched);
  const [unmarking, setUnmarking] = useState<Entry | null>(null);
  const toggle = (entry: Entry) => {
    if (finished && entry.watched) setUnmarking(entry);
    else onToggle(entry.id);
  };
  return (
    <>
      <ul
        className={cn(
          tiles
            ? "grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-2.5 min-[720px]:gap-3"
            : "flex flex-col gap-1",
        )}
      >
        {entries.map((entry, index) => (
          <li
            key={entry.id}
            data-entry-id={entry.id}
            // A tile fills its row's height, so the cards in a row match.
            className={tiles ? "flex" : undefined}
          >
            <EntryRow
              type={type}
              entry={entry}
              previousId={entries[index - 1]?.id}
              followingId={entries[index + 1]?.id}
              isNext={entry.id === nextId}
              tile={tiles}
              posterUrl={
                entry.tmdbId ? posters[String(entry.tmdbId)] : undefined
              }
              onToggle={() => toggle(entry)}
            />
          </li>
        ))}
      </ul>
      {unmarking && (
        <ConfirmDialog
          title="Mark as not watched?"
          message={`“${rowTitle(type, unmarking)}” will be unmarked, so the collection will no longer be finished.`}
          confirmLabel="Unmark"
          destructive={false}
          onConfirm={() => {
            onToggle(unmarking.id);
            setUnmarking(null);
          }}
          onCancel={() => setUnmarking(null)}
        />
      )}
    </>
  );
}
