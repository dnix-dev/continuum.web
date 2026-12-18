import { LinkIcon, ShareIcon } from "@/components/ui/icons";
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
      {/* Over covers it is solid, not see-through: the surface, with a
          green dot. */}
      <span className="relative inline-flex size-full items-center justify-center rounded-[inherit] bg-surface bg-[linear-gradient(var(--accent-soft),var(--accent-soft))] text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_45%,transparent)]">
        <ShareIcon />
        <span className="absolute -top-px -right-px size-2 rounded-full bg-(--success) ring-2 ring-surface" />
      </span>
      <span className="pointer-events-none absolute top-full left-0 z-20 mt-1.5 rounded-[9px] bg-primary px-2.5 py-[7px] text-[12.5px] leading-none font-semibold whitespace-nowrap text-bg opacity-0 transition-opacity group-hover/shared:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden">
        Shared{followers !== undefined && ` · ${followers} following`}
      </span>
    </span>
  );
}

/**
 * Says a group is a copy that still follows a shared group: a pale tile with a
 * link, next to the share icon of a group you shared yourself.
 */
export function CopiedMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("group/copied inline-flex shrink-0", className)}
    >
      <span className="inline-flex size-full items-center justify-center rounded-[inherit] bg-surface bg-[linear-gradient(var(--accent-soft),var(--accent-soft))] text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_45%,transparent)]">
        <LinkIcon />
      </span>
      <span className="pointer-events-none absolute top-full left-0 z-20 mt-1.5 rounded-[9px] bg-primary px-2.5 py-[7px] text-[12.5px] leading-none font-semibold whitespace-nowrap text-bg opacity-0 transition-opacity group-hover/copied:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden">
        Copied from a shared group
      </span>
    </span>
  );
}
