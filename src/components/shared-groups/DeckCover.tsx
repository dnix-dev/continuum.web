import { Poster } from "@/components/media/Poster";
import { TypeIcon } from "@/components/ui/type-icon";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

type Cover = Pick<MediaItem, "id" | "title" | "posterUrl" | "type">;

// Where each poster sits, sized from the cover's width: the front one, then a
// pair behind it and a second pair behind those. Each pair fans out further on
// hover and keyboard focus.
const BEHIND_1 =
  "z-[4] bottom-[14cqw] left-[15cqw] h-[105cqw] w-[70cqw] rounded-[12px]";
const BEHIND_2 =
  "z-[3] bottom-[17cqw] left-[17cqw] h-[99cqw] w-[66cqw] rounded-[12px]";
const LAYERS = [
  "z-[5] bottom-[6cqw] left-[13cqw] h-[111cqw] w-[74cqw] rounded-[14px]",
  `${BEHIND_1} -rotate-6 motion-safe:group-hover:-rotate-9 motion-safe:group-focus-visible:-rotate-9`,
  `${BEHIND_1} rotate-6 motion-safe:group-hover:rotate-9 motion-safe:group-focus-visible:rotate-9`,
  `${BEHIND_2} -rotate-12 motion-safe:group-hover:-rotate-16 motion-safe:group-focus-visible:-rotate-16`,
  `${BEHIND_2} rotate-12 motion-safe:group-hover:rotate-16 motion-safe:group-focus-visible:rotate-16`,
];

/** The poster, or the type's icon where there is none, so no layer is empty. */
function Face({ cover, className }: { cover: Cover; className: string }) {
  return cover.posterUrl ? (
    <Poster
      id={cover.id}
      title={cover.title}
      src={cover.posterUrl}
      className={cn(
        "absolute aspect-auto bg-raised object-cover text-[18cqw]",
        className,
      )}
    />
  ) : (
    <span
      className={cn(
        "absolute flex items-center justify-center bg-raised text-muted [&_svg]:size-[18cqw]",
        className,
      )}
    >
      <TypeIcon type={cover.type} />
    </span>
  );
}

/**
 * The fanned deck of a group's first five posters, filling a 2:3 cover. One
 * title is just its poster, full bleed. Put it inside a link with the class
 * `group`, which is what spreads the deck.
 */
export function DeckCover({ covers }: { covers: Cover[] }) {
  const solo = covers.length === 1;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "@container relative isolate block aspect-2/3 w-full overflow-hidden rounded-lg transition-shadow duration-250 group-hover:shadow-(--shadow-deck-hover) group-focus-visible:shadow-(--shadow-deck-hover)",
        solo
          ? "shadow-(--shadow-deck-solo)"
          : "bg-(--cover-wash) shadow-[inset_0_0_0_1px_var(--accent-line)]",
      )}
    >
      {solo ? (
        <Face cover={covers[0]} className="inset-0 size-full rounded-lg" />
      ) : (
        <>
          <span className="absolute inset-0 bg-[radial-gradient(70cqw_40cqw_at_50%_100%,var(--cover-glow),transparent)]" />
          {covers.slice(0, LAYERS.length).map((cover, index) => (
            <Face
              key={cover.id}
              cover={cover}
              className={cn(
                "origin-bottom shadow-(--shadow-deck) transition-[rotate] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                LAYERS[index],
              )}
            />
          ))}
        </>
      )}
    </span>
  );
}
