import { Poster } from "@/components/media/Poster";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

/**
 * Up to three covers of a group's titles, each one after the first tilted and
 * overlapping the one before. `className` sets the size of each cover and how
 * far the next one overlaps.
 */
export function CoverStack({
  items,
  className,
  edgeClassName = "pl-1",
}: {
  items: MediaItem[];
  className: string;
  /** Space around the stack; the padding on its left by default. */
  edgeClassName?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("flex shrink-0", edgeClassName)}>
      {items.slice(0, 3).map((item) => (
        <Poster
          key={item.id}
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          className={cn(
            "border-2 border-bg text-xs shadow-md [&:not(:first-child)]:rotate-4",
            className,
          )}
        />
      ))}
    </div>
  );
}
