import { ShareIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Says a group has a share link that works: the share icon; hovering names it
 * and, for a listed group, how many copies follow.
 * The link around it already says "shared" to a screen reader.
 */
export function SharedMark({
  followers,
  className,
}: {
  /** Left out for a group others do not see listed. */
  followers?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("group/shared inline-flex shrink-0", className)}
    >
      {/* Over covers, as the group's own Share button looks while a link
          works: the wash laid over the surface, and the accent dot. */}
      <span className="relative inline-flex size-full items-center justify-center rounded-[inherit] bg-surface bg-[linear-gradient(var(--cover-wash),var(--cover-wash))] text-accent-hover shadow-[inset_0_0_0_1.5px_var(--accent-line)]">
        <ShareIcon />
        <span className="absolute -top-px -right-px size-2 rounded-full bg-accent ring-2 ring-surface" />
      </span>
      <span className="pointer-events-none absolute top-full left-0 z-20 mt-1.5 rounded-[9px] bg-primary px-2.5 py-[7px] text-[12.5px] leading-none font-semibold whitespace-nowrap text-bg opacity-0 transition-opacity group-hover/shared:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden">
        Shared{followers !== undefined && ` · ${followers} following`}
      </span>
    </span>
  );
}
