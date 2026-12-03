import { groupBySeason, listHeading } from "@/lib/entries";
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
  // With one season, the order that changes is its episodes'.
  const heading = seasons.length > 1 ? "Seasons" : listHeading(props.type);

  return (
    <div className="flex flex-col gap-3">
      {props.entries.length > 1 && (
        <div className="flex items-center justify-between gap-2 pl-2">
          <h2 className="text-[17px] font-bold">{heading}</h2>
          <SortButton groupName={heading} />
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
