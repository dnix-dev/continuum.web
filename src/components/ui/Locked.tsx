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
  faded = false,
}: {
  locked: boolean;
  /** Greyed as well as dimmed: what sits behind a task of its own. */
  faded?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      inert={locked}
      className={cn(
        "transition-opacity duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
        locked && (faded ? "opacity-[.45] saturate-[.7]" : "opacity-50"),
        className,
      )}
    >
      {children}
    </div>
  );
}
