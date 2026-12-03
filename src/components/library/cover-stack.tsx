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
}: {
  items: MediaItem[];
  className: string;
}) {
  return (
    <div aria-hidden="true" className="flex shrink-0 pl-1">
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
