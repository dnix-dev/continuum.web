import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SearchIcon } from "./icons";

/**
 * Every text box in the app: the same soft control as the library search. A
 * tinted fill and no outline at rest, a little darker on hover, and on focus a
 * white fill, an accent border and a soft ring. 40px tall, 12px corners.
 * A search box gets its magnifying glass.
 */
export const FIELD =
  "w-full rounded-md border border-transparent bg-hover text-body text-primary placeholder:text-muted outline-none transition-[background-color,border-color,box-shadow] duration-150 hover:bg-selected focus:border-accent focus:bg-surface focus:shadow-(--shadow-field-focus) disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:focus:shadow-(--shadow-field-invalid) motion-reduce:transition-none";

export function Input({
  className,
  icon,
  type,
  ...props
}: ComponentProps<"input"> & {
  /** Drawn inside the left edge. Search boxes have a magnifying glass. */
  icon?: ReactNode;
}) {
  const mark = icon ?? (type === "search" ? <SearchIcon /> : undefined);
  const input = (
    <input
      type={type}
      className={cn(FIELD, "h-10 px-3", mark && "pl-10", className)}
      {...props}
    />
  );
  if (!mark) return input;
  return (
    <div className="group relative w-full min-w-0 flex-1">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted transition-colors duration-150 group-focus-within:text-accent [&_svg]:size-4"
      >
        {mark}
      </span>
      {input}
    </div>
  );
}
