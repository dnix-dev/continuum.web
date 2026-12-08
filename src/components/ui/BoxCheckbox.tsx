import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * The app's checkbox: a real input, focusable and announced, with a drawn box
 * beside it. Put it in a label that has the class `group/box` and holds its
 * words, so the whole row is one tap. `indeterminate` draws the mixed state,
 * such as a "select all" over some ticks.
 */
export function BoxCheckbox({
  indeterminate = false,
  boxClassName,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  indeterminate?: boolean;
  /** Changes the box's shape or size, such as a round "All". */
  boxClassName?: string;
}) {
  return (
    <>
      <input
        type="checkbox"
        className={cn("peer sr-only", className)}
        ref={(element) => {
          if (element) element.indeterminate = indeterminate;
        }}
        {...props}
      />
      <span
        aria-hidden="true"
        className={cn(
          "grid size-[18px] shrink-0 place-items-center rounded-[6px] bg-surface text-on-accent shadow-[inset_0_0_0_1.5px_var(--field-border)] transition-[background-color,box-shadow] duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
          "group-hover/box:shadow-[inset_0_0_0_1.5px_var(--accent)]",
          "peer-checked:bg-accent peer-indeterminate:bg-accent",
          "peer-checked:!shadow-none peer-indeterminate:!shadow-none",
          "peer-focus-visible:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)]",
          "peer-disabled:opacity-45",
          // The marks are inside the box, so the box is what reads the input.
          "peer-checked:[&>svg:first-child]:block peer-indeterminate:[&>svg:first-child]:!hidden peer-indeterminate:[&>svg:last-child]:block",
          boxClassName,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="hidden size-3"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.4}
          strokeLinecap="round"
          className="hidden size-3"
        >
          <path d="M6 12h12" />
        </svg>
      </span>
    </>
  );
}
