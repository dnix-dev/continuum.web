import { groupBySeason } from "@/lib/entries";
import { RANGE_SIZE } from "@/lib/ranges";
import { useEntryEditing } from "./EntryEditing";
import type { EntriesProps } from "./EntryRows";
import { SeasonGroup } from "./SeasonGroup";
import { SortButton } from "./SortButton";

/** Every season, in either order; the one you're up to starts open. */
export function SeasonList({
  openSeason,
  ...props
}: Omit<EntriesProps, "groupName"> & { openSeason: number }) {
  const newestFirst = useEntryEditing()?.newestFirst ?? false;
  const seasons = groupBySeason(props.entries);
  if (newestFirst) seasons.reverse();
  // Worth sorting with several seasons, or one long enough to have ranges.
  const sortable =
    seasons.length > 1 ||
    seasons.some(([, entries]) => entries.length > RANGE_SIZE);

  return (
    <div className="flex flex-col gap-3">
      {sortable && (
        <div className="flex items-center justify-between gap-2 pl-2">
          <h2 className="font-semibold">Seasons</h2>
          <SortButton groupName="Seasons" />
        </div>
      )}
      {seasons.map(([season, entries]) => (
        <SeasonGroup
          {...props}
          key={season}
          season={season}
          entries={entries}
          defaultOpen={season === openSeason}
        />
      ))}
    </div>
  );
}
