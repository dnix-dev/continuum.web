"use client";

import { Popover } from "@base-ui/react/popover";
import { CheckIcon, LayersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";
import { Marquee } from "@/components/ui/Marquee";

// One of the two badges a same-name note is drawn as.
const BADGE =
  "inline-flex items-center rounded-full bg-(--pill-bg-solid) whitespace-nowrap shadow-(--shadow-deck-pill)";
const BADGE_CARD =
  "h-7 gap-1.5 px-2.5 text-[12.5px] max-[639.98px]:h-[22px] max-[639.98px]:gap-1 max-[639.98px]:px-1.5 max-[639.98px]:text-[10.5px] [&_svg]:size-3.5 max-[639.98px]:[&_svg]:size-3";
// On a row's small cover.
const BADGE_ROW = "h-5 gap-0.5 px-1 text-[10px] [&_svg]:size-2.5";

const count = (n: number) => `${n} new ${n === 1 ? "title" : "titles"}`;

/**
 * On the stacked posters, what the group has to do with one of yours: a group
 * of the same name that adding would join, or a group that has every title
 * already. A click opens the whole of it. A row's cover is small, so there the
 * pill is slimmer and in its top left corner.
 */
export function CoverNote({
  group,
  small = false,
  crowded = false,
}: {
  group: Pick<SharedGroupHit, "added" | "sameName" | "identicalGroup">;
  /** On a row's small cover: a smaller pill along the bottom, words kept. */
  small?: boolean;
  /** On a small cover: the heart count takes the right corner, so keep clear of it. */
  crowded?: boolean;
}) {
  if (group.added) return null;
  const note = group.sameName
    ? {
        icon: <LayersIcon />,
        short: `Same name · +${group.sameName.fresh} new`,
        heading: "You have a group with this name",
        body: `Your “${group.sameName.name}” group is missing some of these titles. Adding this group joins it and brings ${count(group.sameName.fresh)}. Titles you have keep their progress and notes.`,
      }
    : group.identicalGroup
      ? {
          icon: <CheckIcon />,
          short: "Same titles",
          heading: "Nothing here is new to you",
          body: `Your “${group.identicalGroup}” group already holds every title in this group.`,
        }
      : undefined;
  if (!note) return null;
  // A same-name note is two badges, one under the other.
  const badges = group.sameName
    ? ["Same name", `+${group.sameName.fresh} new`]
    : undefined;

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`${note.heading}. Show details`}
        className={
          badges
            ? // Two badges are one button, on the cover's top left.
              cn(
                "absolute z-10 flex cursor-pointer flex-col items-start rounded-[14px] font-semibold text-(--pill-ink) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
                small
                  ? "top-1 left-1 gap-0.5"
                  : "top-2 left-2 gap-1 max-[639.98px]:top-1.5 max-[639.98px]:left-1.5",
              )
            : cn(
                // Above the entry's own link, which covers the whole of it.
                "z-10 inline-flex cursor-pointer items-center rounded-full bg-(--pill-bg-solid) font-semibold text-(--pill-ink) shadow-(--shadow-deck-pill) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
                small
                  ? // A row's cover is small: a slimmer pill in its top left corner,
                    // sliding its words when they are long or the hearts are beside it.
                    cn(
                      "absolute top-1 left-1 h-5 gap-0.5 px-1 text-[10px] [&_svg]:size-2.5",
                      crowded
                        ? "max-w-[calc(100%-3.75rem)]"
                        : "max-w-[calc(100%-0.5rem)]",
                    )
                  : // On a card's posters: a little larger, beside the heart count.
                    "absolute top-2 left-2 h-7 max-w-[calc(100%-4.5rem)] gap-1.5 px-2.5 text-[12.5px] max-[459.98px]:top-1.5 max-[459.98px]:left-1.5 max-[459.98px]:h-6 max-[459.98px]:gap-1 max-[459.98px]:px-2 max-[459.98px]:text-[11.5px] [&_svg]:size-3.5 max-[459.98px]:[&_svg]:size-3",
              )
        }
      >
        {badges ? (
          badges.map((words, index) => (
            <span
              key={words}
              className={cn(BADGE, small ? BADGE_ROW : BADGE_CARD)}
            >
              {index === 0 && <span aria-hidden="true">{note.icon}</span>}
              {words}
            </span>
          ))
        ) : (
          <>
            <span aria-hidden="true" className="shrink-0">
              {note.icon}
            </span>
            <span className="min-w-0">
              <Marquee>{note.short}</Marquee>
            </span>
          </>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="z-60"
        >
          <Popover.Popup className="w-[min(17rem,calc(100vw-1rem))] rounded-[14px] border border-border bg-raised p-3 shadow-(--shadow-popover) transition-[opacity,translate] duration-(--dur-fast) outline-none data-ending-style:-translate-y-1 data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none">
            <Popover.Title className="text-[13.5px] font-bold">
              {note.heading}
            </Popover.Title>
            <Popover.Description className="mt-1 text-[13px] leading-normal text-secondary">
              {note.body}
            </Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
