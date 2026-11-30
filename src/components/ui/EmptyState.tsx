import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg bg-surface px-6 py-12 text-center shadow-sm",
        className,
      )}
    >
      <h2 className="text-title font-semibold">{title}</h2>
      <p className="max-w-sm text-body text-secondary">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
