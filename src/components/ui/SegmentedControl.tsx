import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A row of radio buttons styled as one control; arrow keys work natively. */
export function SegmentedControl<T extends string>({
  name,
  options,
  value,
  onChange,
  disabled,
  className,
  itemClassName,
  ...aria
}: {
  name: string;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
  itemClassName?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
}) {
  return (
    <div
      role="radiogroup"
      {...aria}
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-1 rounded-md bg-bg p-1",
        className,
      )}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "relative flex min-h-11 cursor-pointer items-center justify-center rounded-sm text-secondary transition-colors duration-(--dur-fast) ease-(--ease) has-checked:bg-raised has-checked:font-medium has-checked:text-primary has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-accent",
            itemClassName,
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={disabled}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
