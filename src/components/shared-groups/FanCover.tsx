"use client";

import { Poster } from "@/components/media/Poster";
import type { CSSProperties } from "react";
import { ClapperIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useNarrow } from "./useNarrow";

type Cover = { id: string; title: string; posterUrl?: string };

/** One poster's place: x from the centre, tilt, bottom edge, width, height. */
type Slot = [x: number, tilt: number, bottom: number, w: number, h: number];

// For each number of posters, in units of a 340px-wide panel. The first is the
// primary: nearest the middle and on top. Each further one goes outward and under.
const LAYOUTS: Slot[][] = [
  [[0, 0, -8, 84, 126]],
  [
    [-14, -5, -8, 78, 117],
    [34, 8, -12, 68, 102],
  ],
  [
    [0, 0, -6, 80, 120],
    [-56, -9, -12, 68, 102],
    [56, 9, -12, 68, 102],
  ],
  [
    [-28, -4, -6, 76, 114],
    [30, 6, -10, 68, 102],
    [-84, -12, -14, 64, 96],
    [88, 14, -16, 60, 90],
  ],
  [
    [0, 0, -6, 76, 114],
    [-62, -8, -10, 68, 102],
    [62, 8, -10, 68, 102],
    [-116, -16, -16, 62, 93],
    [116, 16, -16, 62, 93],
  ],
];

// `--u` is one unit of the layout. A grid card's follows its panel's width, up
// to 1.05px, on a phone it is larger, as only three show; a row's is fixed.
const PANEL = {
  // On a phone the cards are half the width: a shorter panel, and the three
  // posters a little wider than it, so the outer two are cropped by its edges.
  grid: "@container h-[150px] w-full rounded-[14px] [--u:min(1px,calc(100cqw/340))] max-[719.98px]:h-[76px] max-[719.98px]:[--u:calc(100cqw/250)] min-[720px]:h-[132px] min-[720px]:[--u:min(0.95px,calc(100cqw/340))]",
  list: "h-[62px] w-[86px] rounded-[12px] [--u:0.36px] min-[720px]:h-[68px] min-[720px]:w-28 min-[720px]:[--u:0.44px]",
};

const units = (n: number) => `calc(${n} * var(--u))`;

/** A group's posters fanned out on a tinted panel: up to five on a wide card
 * three in a row or on a phone's card. */
export function FanCover({
  covers,
  view,
}: {
  covers: Cover[];
  view: keyof typeof PANEL;
}) {
  const narrow = useNarrow();
  // Titles with a picture first; with none at all, placeholders.
  const withPicture = covers.filter((cover) => cover.posterUrl);
  const shown = (withPicture.length ? withPicture : covers).slice(
    0,
    view === "list" || (view === "grid" && narrow) ? 3 : 5,
  );
  const layout = LAYOUTS[shown.length - 1];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative isolate block shrink-0 overflow-hidden bg-(--cover-wash)",
        "bg-[radial-gradient(80%_70%_at_50%_100%,var(--cover-glow),transparent)]",
        // Inside an entry, its posters fan out further under the pointer or
        // the keyboard.
        "motion-safe:group-hover/entry:[--shift:1.12] motion-safe:group-hover/entry:[--turn:1.45] motion-safe:group-has-[a:focus-visible]/entry:[--shift:1.12] motion-safe:group-has-[a:focus-visible]/entry:[--turn:1.45]",
        PANEL[view],
      )}
    >
      {shown.map((cover, index) => {
        const [x, tilt, bottom, width, height] = layout[index];
        const style: CSSProperties = {
          width: units(width),
          height: units(height),
          left: `calc(50% + ${units(x)} * var(--shift, 1) - ${units(width / 2)})`,
          bottom: units(bottom),
          rotate: `calc(${tilt}deg * var(--turn, 1))`,
          transformOrigin: "50% 100%",
          zIndex: shown.length - index,
        };
        return (
          <span
            key={cover.id}
            style={style}
            className="absolute block overflow-hidden rounded-[10px] bg-raised shadow-(--shadow-fan) transition-[rotate,left] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
          >
            {cover.posterUrl ? (
              <Poster
                id={cover.id}
                title={cover.title}
                src={cover.posterUrl}
                className="aspect-auto size-full rounded-none"
              />
            ) : (
              <span className="flex size-full items-center justify-center bg-hover text-muted">
                <ClapperIcon />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
