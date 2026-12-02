"use client";

import { RefreshIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";

/**
 * Fetches your library again and redraws it where you are: no page reload, so
 * the screen, scroll position and anything open stay as they are.
 */
export function RefreshButton({ className }: { className?: string }) {
  const { refresh, refreshing, refreshFailed } = useLibrary();
  const label = refreshFailed
    ? "Couldn't refresh. Try again"
    : refreshing
      ? "Refreshing…"
      : "Refresh";

  return (
    <IconButton
      label={label}
      disabled={refreshing}
      onClick={() => void refresh()}
      className={cn(
        refreshFailed && "text-danger hover:text-danger",
        className,
      )}
    >
      <span
        className={cn(refreshing && "animate-spin motion-reduce:animate-none")}
      >
        <RefreshIcon />
      </span>
    </IconButton>
  );
}
