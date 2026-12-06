import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Turns picking on a list's items on and off: "Select", or "Done" while on. */
export function SelectToggle({
  on,
  onToggle,
  label,
  text = "Select",
}: {
  on: boolean;
  onToggle: () => void;
  /** Names what it selects, for a tooltip and screen readers. */
  label: string;
  /** The words shown while off; "Done" is shown while on. */
  text?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onToggle}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-[12px] px-3.5 text-sm font-semibold whitespace-nowrap transition-colors duration-(--dur-fast) ease-(--ease) focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4",
        on
          ? "bg-accent-soft text-accent-hover"
          : "bg-hover text-primary hover:bg-selected",
      )}
    >
      <CheckIcon />
      {on ? "Done" : text}
    </button>
  );
}
