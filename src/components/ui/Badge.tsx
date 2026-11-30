import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full bg-accent-soft px-2.5 py-0.5 text-caption font-medium text-primary",
        className,
      )}
    >
      {children}
    </span>
  );
}
