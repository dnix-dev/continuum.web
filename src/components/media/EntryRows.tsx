import { cn } from "@/lib/cn";
import { isMovieType } from "@/lib/entries";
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
  // While picking to delete, a finished entry's row is not tinted.
  const selection = useEntryEditing()?.selection;
  // A collection's films show their own posters; other rows have none.
  const posters = useFilmPosters(
    type === "collection"
      ? entries.flatMap((entry) => (entry.tmdbId ? [entry.tmdbId] : []))
      : [],
  );
  return (
    <ul
      className={cn(
        tiles
          ? "grid grid-cols-2 items-start gap-3 min-[720px]:grid-cols-[repeat(auto-fill,minmax(176px,1fr))] min-[720px]:gap-[18px]"
          : cn(
              "flex flex-col",
              type === "collection" ? "gap-2" : "gap-1",
              type !== "movie" && "mt-2",
            ),
      )}
    >
      {entries.map((entry, index) => (
        <li
          key={entry.id}
          data-entry-id={entry.id}
          // A tile fills its row's height, so the cards in a row match. An
          // episode or chapter list item is the hover target, in accent.
          className={cn(
            // Where a jump from the dots lands, just under the top.
            "scroll-mt-4",
            tiles
              ? // An editor takes the whole width of the grid.
                "flex min-w-0 has-[>[data-full]]:col-span-full"
              : cn(
                  !isMovieType(type) && [
                    "mx-3 rounded-[12px] border border-transparent transition-[background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease)",
                    // A form in place of the row has its own card: no frame round it.
                    "has-[form]:border-transparent! has-[form]:bg-transparent! has-[form]:shadow-none!",
                    // A watched episode or chapter keeps the accent tint; others tint on hover.
                    // While picking, a row lights up in the plain hover colour.
                    // Picked to be deleted: the red border and glow of a group's
                    // picked row; pointing at one gives it the same, no tint.
                    selection
                      ? selection.picked.includes(entry.id)
                        ? "border-pick bg-pick/10 shadow-(--shadow-entry-danger)"
                        : "hover:border-pick hover:shadow-(--shadow-entry-danger)"
                      : entry.watched
                        ? "bg-accent-soft focus-within:border-(--accent-line) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover)"
                        : "focus-within:border-(--accent-line) hover:border-(--accent-line) hover:bg-accent-soft hover:shadow-(--shadow-entry-hover)",
                  ],
                ),
          )}
        >
          <EntryRow
            type={type}
            entry={entry}
            previousId={entries[index - 1]?.id}
            followingId={entries[index + 1]?.id}
            isNext={entry.id === nextId}
            tile={tiles}
            posterUrl={entry.tmdbId ? posters[String(entry.tmdbId)] : undefined}
            onToggle={() => onToggle(entry.id)}
          />
        </li>
      ))}
    </ul>
  );
}
