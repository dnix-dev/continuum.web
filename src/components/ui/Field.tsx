import { useId, type ComponentProps, type ReactNode } from "react";
import { AlertIcon } from "@/components/ui/icons";
import { FieldLabel } from "@/components/ui/FieldLabel";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

export function Field({
  label,
  error,
  hint,
  trailing,
  labelAside,
  optional,
  labelClassName,
  className,
  ...props
}: ComponentProps<"input"> & {
  label: string;
  /** Says "Optional" at the right of the label. */
  optional?: boolean;
  labelClassName?: string;
  error?: string;
  /** What to know before typing. */
  hint?: string;
  trailing?: ReactNode;
  /**
   * Sits at the right of the label's line, such as "Forgot password?". It is
   * after the box in reading and tab order, and placed up there by the grid.
   */
  labelAside?: ReactNode;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const described = [hint && hintId, error && errorId]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={cn(
        labelAside
          ? "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5"
          : "flex flex-col gap-1.5",
      )}
    >
      <FieldLabel
        htmlFor={id}
        optional={optional}
        required={props.required}
        className={cn(
          // On the same line as the aside, as tall as a tap target on a phone.
          labelAside &&
            "col-start-1 row-start-1 min-h-6 max-[639.98px]:min-h-11 max-[639.98px]:items-center",
          labelClassName,
        )}
      >
        {label}
      </FieldLabel>
      <div className={cn("relative", labelAside && "col-span-2 row-start-2")}>
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={described || undefined}
          className={cn(
            error && "border-danger",
            trailing && "pr-24",
            className,
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0 flex">{trailing}</div>
        )}
      </div>
      {labelAside && (
        <div className="col-start-2 row-start-1 flex justify-end">
          {labelAside}
        </div>
      )}
      {hint && (
        <p
          id={hintId}
          className={cn(
            "text-caption text-pretty text-secondary",
            labelAside && "col-span-2",
          )}
        >
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          aria-live="polite"
          className={cn(
            "flex items-center gap-1.5 text-caption text-danger [&_svg]:size-3.5",
            labelAside && "col-span-2",
          )}
        >
          <AlertIcon />
          {error}
        </p>
      )}
    </div>
  );
}
