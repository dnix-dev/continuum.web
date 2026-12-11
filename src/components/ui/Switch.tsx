import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * An on / off switch: a 42 × 26px track with a white knob, the accent when on.
 * Name it with `aria-labelledby` (or `aria-label`), as for any control.
 */
export function Switch({
  checked,
  onCheckedChange,
  className,
  ...props
}: Omit<ComponentProps<"button">, "onChange"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-[26px] w-[42px] shrink-0 cursor-pointer rounded-full transition-colors duration-(--dur-fast) ease-(--ease) outline-none focus-visible:shadow-(--shadow-field-focus) disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        checked ? "bg-accent" : "bg-field/40",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[3px] left-[3px] size-5 rounded-full bg-(--on-poster) shadow-sm transition-transform duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
          checked && "translate-x-4",
        )}
      />
    </button>
  );
}
