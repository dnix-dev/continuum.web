import { Poster } from "./Poster";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

// The front poster, then one each side behind it.
const LAYERS = ["z-[3]", "z-[2] -rotate-9", "z-[1] rotate-9"];

/** A group's first posters as a small deck, like the Groups page's cover. */
export function GroupsMiniCover({
  items,
  className,
  posterClassName,
}: {
  items: MediaItem[];
  /** The tile's own size and skin. */
  className?: string;
  /** Where the posters stand on a tile of another size. */
  posterClassName?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative block h-[52px] w-10 shrink-0 overflow-hidden rounded-[11px] bg-(--cover-wash) shadow-[inset_0_0_0_1px_var(--accent-line)]",
        className,
      )}
    >
      {items.slice(0, LAYERS.length).map((item, index) => (
        <Poster
          key={item.id}
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          eager
          className={cn(
            "absolute bottom-[7px] left-[9px] h-[33px] w-[22px] origin-bottom rounded-[4px] text-[10px] shadow-(--shadow-deck)",
            LAYERS[index],
            posterClassName,
          )}
        />
      ))}
    </span>
  );
}
