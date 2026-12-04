import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * The pick mark on a row while entries are picked to delete: an empty ring, and
 * a single check once it is picked. Its row's background is left as it is.
 */
export function SelectMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none [&_svg]:size-4 [&_svg]:stroke-[3]",
        checked ? "bg-accent text-on-accent" : "bg-hover",
      )}
    >
      {checked && <CheckIcon />}
    </span>
  );
}
