import { useRef } from "react";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import type { JumpItem } from "@/lib/jumpStops";
import { listHeading, progressWords } from "@/lib/entries";
import { RANGE_SIZE, toRanges, watchedCount } from "@/lib/ranges";
import { DisclosureGroup } from "./DisclosureGroup";
import { useEntryEditing } from "./EntryEditing";
import { HEADER_ACTION } from "./headerControls";
import { EntryBody } from "./EntryBody";
import type { EntriesProps } from "./EntryRows";
import { canMarkAll, MarkAllButton } from "./MarkAllButton";
import { finishedCount, statusOf } from "@/lib/status";
import { JumpRail } from "./JumpRail";

/** Long lists are split into ranges; the one you're up to starts open. */
export function GroupedEntries({
  rail = false,
  ...props
}: EntriesProps & {
  /** Dots to jump between the ranges; for the list on its own, not a season's. */
  rail?: boolean;
}) {
  const { type, entries, nextId, groupName } = props;
  const scope = useRef<HTMLDivElement>(null);
  const editing = useEntryEditing();
  const newestFirst = editing?.newestFirst ?? false;
  const titleSkipped = editing?.titleSkipped ?? false;

  if (entries.length <= RANGE_SIZE) {
    return (
      <EntryBody
        {...props}
        scope={entries}
        entries={newestFirst ? entries.toReversed() : entries}
      />
    );
  }

  const ranges = toRanges(entries);
  const current = ranges.findIndex((range) =>
    range.some((entry) => entry.id === nextId),
  );
  // Nothing left in this list: open the latest range.
  const openIndex = current === -1 ? ranges.length - 1 : current;
  const unit = listHeading(type);
  // Positions, so each range stays the same group whichever way it is shown.
  const order = ranges.map((_, index) => index);
  if (newestFirst) order.reverse();

  const spanOf = (range: typeof entries) => {
    // Lowest to highest, since rows can be rearranged.
    const numbers = range.map((entry) => entry.number ?? 0);
    return `${Math.min(...numbers)}–${Math.max(...numbers)}`;
  };
  // One dot for each range, in the order shown.
  const stops: JumpItem[] = rail
    ? order.map((index) => ({
        id: `range-${index}`,
        label: `${unit} ${spanOf(ranges[index])}`,
        done: titleSkipped
          ? ranges[index].length
          : finishedCount(ranges[index]),
        total: ranges[index].length,
        status: titleSkipped ? "done" : statusOf(ranges[index]),
        next: index === current,
      }))
    : [];

  return (
    <div ref={scope} className="relative">
      <JumpRail
        items={stops}
        scope={scope}
        noun={unit.toLowerCase()}
        verb={progressWords(type).done}
        order={newestFirst ? "newest" : "oldest"}
      />
      {/* Inside a season's card the ranges are inset from its edges. */}
      <ul
        className={cn(
          "flex flex-col gap-2 py-2 [[role=region]_&]:px-3",
          // Room for the dots down the edge.
        )}
      >
        {order.map((index) => {
          const range = ranges[index];
          const shown = newestFirst ? range.toReversed() : range;
          const span = spanOf(range);
          const title = `${unit} ${span}`;
          return (
            <li key={index}>
              <DisclosureGroup
                title={
                  // One line, sliding if long; a phone shortens "Chapters".
                  <Marquee>
                    {unit === "Chapters" ? (
                      <>
                        <span className="max-[719.98px]:hidden">{unit}</span>
                        <span className="min-[720px]:hidden">Ch.</span>
                      </>
                    ) : (
                      unit
                    )}{" "}
                    {span}
                  </Marquee>
                }
                headingLevel="h3"
                summary={watchedCount(range, titleSkipped)}
                status={titleSkipped ? "done" : statusOf(range)}
                defaultOpen={index === openIndex}
                jumpId={rail ? `range-${index}` : undefined}
                action={
                  canMarkAll(range) && (
                    <MarkAllButton
                      {...props}
                      short
                      className={HEADER_ACTION}
                      entries={range}
                      groupName={`${groupName}, ${title}`}
                    />
                  )
                }
              >
                <EntryBody {...props} scope={entries} entries={shown} />
              </DisclosureGroup>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
