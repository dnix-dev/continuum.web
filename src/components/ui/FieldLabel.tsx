import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** A form page's label and box: 13.5px bold, and a 46px box with 13px corners. */
export const FORM_LABEL = "text-[13.5px] font-semibold";
export const FORM_INPUT = "h-[46px] rounded-[13px] px-3.5 text-[15px]";

/**
 * A form field's label. A required field gets a red star (and ", required"
 * for a screen reader); an optional one says "Optional" at the right of the
 * same line, which a screen reader reads as part of the label.
 */
export function FieldLabel({
  as: Tag = "label",
  optional,
  required,
  className,
  children,
  ...props
}: Omit<ComponentProps<"label">, "ref"> & {
  as?: "label" | "span";
  optional?: boolean;
  required?: boolean;
}) {
  return (
    <Tag
      className={cn(
        "flex items-baseline justify-between gap-2 text-caption font-medium",
        className,
      )}
      {...props}
    >
      <span>
        {children}
        {required && (
          <>
            <span aria-hidden="true" className="ml-1 text-danger">
              *
            </span>
            <span className="sr-only">, required</span>
          </>
        )}
      </span>
      {optional && (
        <span className="text-xs font-medium text-muted">Optional</span>
      )}
    </Tag>
  );
}
