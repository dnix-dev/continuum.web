"use client";

import { LinkIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";

/**
 * A film's own link on its row or tile: the site it goes to. A tap opens the
 * film's note and link window, and does not mark the film.
 */
export function FilmLink({
  label,
  title,
  onOpen,
  className,
}: {
  label: string;
  title: string;
  onOpen: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={`Open the link for ${title}`}
      onClick={onOpen}
      className={cn(
        // Above the row's own button, and taller to a finger than it looks.
        "relative z-[2] flex max-w-full cursor-pointer items-center gap-1.5 rounded-sm text-left text-[12.5px] text-muted outline-none before:absolute before:-inset-x-1 before:-inset-y-1.5 hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[13px] [&_svg]:shrink-0",
        className,
      )}
    >
      <LinkIcon />
      <span className="min-w-0">
        <Marquee>{label}</Marquee>
      </span>
    </button>
  );
}
