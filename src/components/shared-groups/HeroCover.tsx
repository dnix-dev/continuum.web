import type { CSSProperties } from "react";
import { Poster } from "@/components/media/Poster";
import { LayersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type Cover = { id: string; title: string; posterUrl?: string };

/**
 * One poster's place on the tile: how far from the middle (in tile heights, so
 * the stack scales with the tile), and its tilt. The first poster of the list
 * goes on top, in front; of three, it is the middle one.
 */
type Slot = { x: number; tilt: number };

const LAYOUTS: Slot[][] = [
  [{ x: 0, tilt: -3 }],
  [
    { x: -7, tilt: -5 },
    { x: 7, tilt: 7 },
  ],
  [
    { x: 0, tilt: 2 },
    { x: -12, tilt: -7 },
    { x: 12, tilt: 9 },
  ],
];

/**
 * Sizes are in `--s`: one percent of the tile's height, or less when the tile
 * is tall and narrow, so the stack never reaches past its sides. A poster is
 * 2:3 and 80 of them high.
 */
const HEIGHT = 80;
const WIDTH = (HEIGHT * 2) / 3;
const u = (n: number) => `calc(${n} * var(--s))`;

/**
 * The shared page's cover: up to three posters, stacked and tilted, centred on
 * a tinted tile whatever its size. Sizes follow the tile's height (a size
 * container), so the stack never clips and never leaves a gap. With no
 * pictures at all, a layers icon stands in.
 */
export function HeroCover({
  covers,
  className,
}: {
  covers: Cover[];
  className?: string;
}) {
  const withPicture = covers.filter((cover) => cover.posterUrl);
  const shown = withPicture.slice(0, 3);
  const layout = LAYOUTS[shown.length - 1];

  return (
    <span
      aria-hidden="true"
      style={{ containerType: "size" }}
      className={cn(
        "relative block overflow-hidden rounded-[14px] bg-[linear-gradient(160deg,var(--soft2),var(--soft))]",
        className,
      )}
    >
      {layout ? (
        <span
          className="absolute inset-0 block"
          style={{ "--s": "min(1cqh, 1.05cqw)" } as CSSProperties}
        >
          {shown.map((cover, index) => {
            const { x, tilt } = layout[index];
            const style: CSSProperties = {
              top: "50%",
              height: u(HEIGHT),
              width: u(WIDTH),
              left: `calc(50% - ${u(WIDTH / 2)} + ${u(x)})`,
              transform: `translateY(-50%) rotate(${tilt}deg)`,
              // The first is in front.
              zIndex: shown.length - index,
            };
            return (
              <span
                key={cover.id}
                style={style}
                className="absolute block overflow-hidden rounded-[10px] bg-raised shadow-[0_0_0_2px_var(--surface),0_8px_18px_rgb(28_24_48/0.28)]"
              >
                <Poster
                  id={cover.id}
                  title={cover.title}
                  src={cover.posterUrl}
                  className="aspect-auto size-full rounded-none object-cover"
                />
              </span>
            );
          })}
        </span>
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-accent [&_svg]:size-10">
          <LayersIcon />
        </span>
      )}
    </span>
  );
}
