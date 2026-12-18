import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** The pick mark on a pinned title while titles are picked to unpin. */
export function PickCircle({
  checked,
  className,
}: {
  checked: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full [&_svg]:size-[15px] [&_svg]:stroke-[3]",
        checked
          ? "bg-accent text-on-accent shadow-(--shadow-pick-on)"
          : "bg-(--pill-bg) shadow-(--shadow-pick-off)",
        className,
      )}
    >
      {checked && <CheckIcon />}
    </span>
  );
}
