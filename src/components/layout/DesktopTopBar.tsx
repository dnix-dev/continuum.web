"use client";

import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { HomeIcon, PanelIcon, PlusIcon } from "@/components/ui/icons";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { RefreshButton } from "./RefreshButton";
import { TopSearch } from "./TopSearch";
import type { SidebarOpening } from "./useSidebarOpening";

/**
 * From 1024px. Left: the button that keeps the sidebar open, and Dashboard,
 * both moving along when the sidebar opens over the page. Right: find something
 * of yours, or add.
 */
export function DesktopTopBar({
  pinned,
  opening,
  onToggle,
}: {
  pinned: boolean;
  opening: SidebarOpening;
  onToggle: () => void;
}) {
  const { view, showView } = useView();
  const label = pinned ? "Collapse sidebar" : "Keep sidebar open";

  return (
    <header
      className={cn(
        // Above the page, so the search results lie over it.
        "relative z-10 hidden min-h-16 items-center gap-3 border-b border-border bg-glass pr-4 backdrop-blur-glass transition-[padding] duration-(--dur-base) ease-(--ease) lg:flex",
        !pinned && opening.opened
          ? "pl-[calc(var(--sidebar-w)-var(--sidebar-w-collapsed)+0.75rem)]"
          : "pl-3",
      )}
    >
      <span
        // Beside the sidebar; the mouse on either button keeps it open.
        className="inline-flex gap-2"
        onPointerEnter={opening.keep}
        onPointerLeave={opening.leave}
      >
        <IconButton
          label={label}
          title={label}
          aria-expanded={pinned}
          className="border border-border bg-surface"
          onClick={() => {
            // Collapsing must really collapse: the mouse is still on the
            // button, which counts as part of the sidebar, so forget the hover.
            if (pinned) opening.close();
            onToggle();
          }}
        >
          <PanelIcon />
        </IconButton>
        <IconButton
          label="Dashboard"
          title="Dashboard"
          aria-current={view.name === "home" ? "page" : undefined}
          // A tint of the accent behind an accent icon, no border.
          // Already on the Dashboard: grey and fainter, and not clickable.
          disabled={view.name === "home"}
          className="bg-accent/15 text-accent hover:bg-accent/25 hover:text-accent disabled:cursor-default disabled:bg-hover disabled:text-secondary disabled:opacity-50 disabled:hover:bg-hover disabled:hover:text-secondary"
          onClick={() => showView({ name: "home" })}
        >
          <HomeIcon />
        </IconButton>
      </span>
      <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
        <TopSearch />
        <RefreshButton />
        <Button
          aria-current={view.name === "search" ? "page" : undefined}
          className="shrink-0"
          onClick={() => showView({ name: "search" })}
        >
          <PlusIcon />
          Add
        </Button>
      </div>
    </header>
  );
}
