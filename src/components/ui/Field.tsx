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
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const described = [hint && hintId, error && errorId]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel
        htmlFor={id}
        optional={optional}
        required={props.required}
        className={labelClassName}
      >
        {label}
      </FieldLabel>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={described || undefined}
          className={cn(
            error && "border-danger",
            trailing && "pr-18",
            className,
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0 flex">{trailing}</div>
        )}
      </div>
      {hint && (
        <p id={hintId} className="text-caption text-pretty text-secondary">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          aria-live="polite"
          className="flex items-center gap-1.5 text-caption text-danger [&_svg]:size-3.5"
        >
          <AlertIcon />
          {error}
        </p>
      )}
    </div>
  );
}
