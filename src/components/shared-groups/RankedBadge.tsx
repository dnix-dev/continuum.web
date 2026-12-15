import { RankedIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Says a list is a ranking by the person who made it. With their name where
 * there is room, "Ranked list" where there is not.
 */
export function RankedBadge({
  by,
  label,
  className,
}: {
  by?: string;
  /** Just these words beside the icon, in place of "Ranked by …". */
  label?: string;
  className?: string;
}) {
  return (
    <span
      title={by ? `Ranked by ${by}` : "Ranked by its creator"}
      className={cn(
        "inline-flex h-6 max-w-full items-center gap-1 rounded-sm bg-(--soft) px-[9px] text-[12.5px] font-semibold text-(--accent-strong) [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
    >
      <RankedIcon />
      <span className="min-w-0 truncate">
        {label ? (
          label
        ) : by ? (
          <>
            Ranked by <b className="font-bold">{by}</b>
          </>
        ) : (
          "Ranked list"
        )}
      </span>
    </span>
  );
}
