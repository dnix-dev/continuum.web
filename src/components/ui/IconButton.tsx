import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function IconButton({
  label,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-md text-secondary transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover hover:text-primary",
        className,
      )}
      {...props}
    />
  );
}
