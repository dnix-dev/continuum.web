import { useId, type ComponentProps } from "react";
import { FieldLabel } from "@/components/ui/FieldLabel";
import { cn } from "@/lib/cn";
import { FIELD } from "./Input";

export function Textarea({
  label,
  optional,
  showCount,
  labelClassName,
  className,
  ...props
}: ComponentProps<"textarea"> & {
  label: string;
  /** Says "Optional" at the right of the label. */
  optional?: boolean;
  /** Counts the letters used, "12 / 1000", under the box. */
  showCount?: boolean;
  labelClassName?: string;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel htmlFor={id} optional={optional} className={labelClassName}>
        {label}
      </FieldLabel>
      <textarea
        id={id}
        rows={2}
        maxLength={1000}
        className={cn(FIELD, "resize-y px-3 py-2.5", className)}
        {...props}
      />
      {showCount && (
        <p
          aria-hidden="true"
          className={cn(
            "text-right text-caption tabular-nums",
            String(props.value ?? "").length >= (props.maxLength ?? 1000)
              ? "text-danger"
              : "text-muted",
          )}
        >
          {String(props.value ?? "").length} / {props.maxLength ?? 1000}
        </p>
      )}
    </div>
  );
}
