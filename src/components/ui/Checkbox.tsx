import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { StatusMark } from "./StatusMark";

/**
 * Round "watched" toggle, drawn as a status icon. Wrap it in a label to make a
 * whole row tappable.
 */
export function Checkbox({
  next,
  skipped,
  className,
  markClassName,
  checked,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  checked: boolean;
  /** Where you're up to: shows a bookmark until it is ticked. */
  next?: boolean;
  /** Passed over: a skip mark, until it is unskipped. */
  skipped?: boolean;
  /** Extra classes for the drawn icon, for a page that styles it its own way. */
  markClassName?: string;
}) {
  const status = checked
    ? "done"
    : skipped
      ? "skipped"
      : next
        ? "progress"
        : "new";

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        {...props}
      />
      <StatusMark
        status={status}
        // Unticked ones keep a ring, so they still read as buttons.
        className={cn(
          "transition-colors duration-(--dur-fast) ease-(--ease) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
          status === "progress" && "border border-accent",
          status === "new" && "border border-(--text-muted)",
          markClassName,
        )}
      />
    </span>
  );
}
