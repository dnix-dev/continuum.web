import { LayersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";

/**
 * Why a group is offered when it was found by a title inside it: the same quiet
 * pill as "Includes …" on a collection, naming the title that matched.
 */
export function GroupIncludes({
  includes,
  className,
}: {
  includes: SharedGroupHit["includes"];
  className?: string;
}) {
  if (!includes) return null;
  const { title, more } = includes;
  const text = `Includes “${title}”${more > 0 ? ` and ${more} more` : ""}`;
  return (
    <span
      title={text}
      className={cn(
        "flex h-[22px] w-fit max-w-full min-w-0 items-center gap-1.5 rounded-full bg-hover px-2.5 text-[12px] text-secondary shadow-[inset_0_0_0_1px_var(--border)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex shrink-0 text-accent [&_svg]:size-[13px]"
      >
        <LayersIcon />
      </span>
      <span className="min-w-0 truncate">
        <span className="font-medium text-muted">Includes </span>
        <span className="font-semibold text-primary">“{title}”</span>
        {more > 0 && (
          <span className="font-medium text-muted"> +{more} more</span>
        )}
      </span>
    </span>
  );
}
