import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "min-h-11 w-full rounded-md border border-border bg-surface px-4 text-body text-primary shadow-sm placeholder:text-muted",
        className,
      )}
      {...props}
    />
  );
}
