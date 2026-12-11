import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * While something else is going on (titles picked to delete), the controls
 * that don't belong to it are dimmed and can't be clicked, focused or reached
 * with the keyboard.
 */
export function Locked({
  locked,
  className,
  children,
}: {
  locked: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      inert={locked}
      className={cn(
        "transition-opacity duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
        locked && "opacity-50",
        className,
      )}
    >
      {children}
    </div>
  );
}
