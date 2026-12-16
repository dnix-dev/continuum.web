import { Poster } from "@/components/media/Poster";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

/** What a cover needs: a group's titles, or a shared group's, both work. */
type Cover = Pick<MediaItem, "id" | "title" | "posterUrl">;

/**
 * Up to five covers of a group's titles, each tilted one overlapping the one to
 * its left, so the first title is in front at the right. `className` sets the size of each cover and how
 * far the next one overlaps.
 */
export function CoverStack({
  items,
  className,
  edgeClassName = "pl-1",
}: {
  items: Cover[];
  className: string;
  /** Space around the stack; the padding on its left by default. */
  edgeClassName?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("flex shrink-0", edgeClassName)}>
      {/* Drawn last to first: the last drawn is on top, at the right. */}
      {items
        .slice(0, 5)
        .toReversed()
        .map((item) => (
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
