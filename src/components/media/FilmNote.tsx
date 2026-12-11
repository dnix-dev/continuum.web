"use client";

import { FileTextIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { Marquee } from "@/components/ui/Marquee";

/**
 * A film's note on its row or tile: the first line only, with how many more
 * there are. A tap opens the whole note, and does not mark the film.
 */
export function FilmNote({
  note,
  title,
  short = false,
  onOpen,
  className,
}: {
  note: string;
  title: string;
  /** "+1" in place of "+1 more", for a tile. */
  short?: boolean;
  onOpen: () => void;
  className?: string;
}) {
  const [first, ...more] = note.split("\n").filter((line) => line.trim());
  return (
    <button
      type="button"
      aria-label={`Read the note on ${title}`}
      onClick={onOpen}
      className={cn(
        // Above the row's own button, and taller to a finger than it looks.
        "relative z-[2] flex max-w-full cursor-pointer items-center gap-1.5 rounded-sm text-left text-[12.5px] text-muted outline-none before:absolute before:-inset-x-1 before:-inset-y-1.5 hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[13px] [&_svg]:shrink-0",
        className,
      )}
    >
      <FileTextIcon />
      <span className="min-w-0 italic">
        <Marquee>{first}</Marquee>
      </span>
      {more.length > 0 && (
        <span className="shrink-0 text-[12px] font-semibold text-accent-hover">
          +{more.length}
          {!short && " more"}
        </span>
      )}
    </button>
  );
}
