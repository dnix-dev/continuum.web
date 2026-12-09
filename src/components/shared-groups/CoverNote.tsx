"use client";

import { Popover } from "@base-ui/react/popover";
import { CheckIcon, LayersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";

const count = (n: number) => `${n} new ${n === 1 ? "title" : "titles"}`;

/**
 * On the stacked posters, what the group has to do with one of yours: a group
 * of the same name that adding would join, or a group that has every title
 * already. A click opens the whole of it. A row's cover is small, so there the
 * pill is an icon alone.
 */
export function CoverNote({
  group,
  compact = false,
}: {
  group: Pick<SharedGroupHit, "added" | "sameName" | "identicalGroup">;
  compact?: boolean;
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

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`${note.heading}. Show details`}
        title={compact ? note.heading : undefined}
        className={cn(
          // Above the entry's own link, which covers the whole of it.
          "absolute top-1.5 left-1.5 z-10 inline-flex cursor-pointer items-center gap-1 rounded-full bg-(--pill-bg-solid) text-(--pill-ink) shadow-(--shadow-deck-pill) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-3",
          compact
            ? "size-5 justify-center"
            : "h-6 max-w-[calc(100%-0.75rem)] px-2 text-[11.5px] font-semibold",
        )}
      >
        <span aria-hidden="true" className="shrink-0">
          {note.icon}
        </span>
        {!compact && <span className="truncate">{note.short}</span>}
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
