import { Poster } from "@/components/media/Poster";
import { LayersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { AdminGroup } from "@/server/admin/groups";

// The first title in front and taller, the next two leaning out behind it.
const PLACES = [
  "left-1/2 z-10 h-[78%] w-[38%] -translate-x-1/2",
  "left-[14%] h-[66%] w-[34%] -rotate-8",
  "right-[14%] h-[66%] w-[34%] rotate-8",
];

/** Three of a group's posters in a small square-cornered box. */
export function GroupThumb({ covers }: { covers: AdminGroup["covers"] }) {
  return (
    <span
      aria-hidden="true"
      className="relative isolate flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-(--cover-wash) text-muted sm:h-[72px] sm:w-24 [&>svg]:size-6"
    >
      {!covers.length && <LayersIcon />}
      {covers.slice(0, PLACES.length).map((cover, index) => (
        <Poster
          key={cover.id}
          id={cover.id}
          title={cover.title}
          src={cover.posterUrl}
          className={cn(
            "absolute bottom-0 aspect-auto rounded-[7px] text-xs shadow-(--shadow-fan)",
            PLACES[index],
          )}
        />
      ))}
    </span>
  );
}
