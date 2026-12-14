"use client";

import { IconButton } from "@/components/ui/IconButton";
import { HomeIcon, PanelIcon } from "@/components/ui/icons";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { AddButton } from "./AddButton";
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
  const label = pinned ? "Unpin sidebar" : "Pin sidebar";

  return (
    <header
      className={cn(
        // Above the page, so the search results lie over it.
        "relative z-10 hidden min-h-16 items-center gap-2.5 border-b border-border bg-glass pr-4 backdrop-blur-glass transition-[padding] duration-(--dur-base) ease-(--ease) lg:flex",
        !pinned && opening.opened
          ? "pl-[calc(var(--sidebar-w)-var(--sidebar-w-collapsed)+0.75rem)]"
          : "pl-3",
      )}
    >
      <span
        // Beside the sidebar; the mouse on either button keeps it open.
        className="inline-flex gap-2.5"
        onPointerEnter={opening.keep}
        onPointerLeave={opening.leave}
      >
        <IconButton
          label={label}
          title={label}
          // Pinned: the sidebar stays open and pushes the page. Not pinned: a
          // rail that only opens over it.
          aria-pressed={pinned}
          className="size-10 rounded-md border border-border bg-surface"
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
          // Plain on every page but the Dashboard, so it is never a second
          // thing that looks active; there it takes the accent tint.
          className={cn(
            "size-10 rounded-md border",
            view.name === "home"
              ? "pointer-events-none border-transparent bg-accent-soft text-accent-hover"
              : "border-border bg-surface text-secondary hover:bg-hover hover:text-primary",
          )}
          onClick={() => showView({ name: "home" })}
        >
          <HomeIcon />
        </IconButton>
      </span>
      <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
        <TopSearch />
        <AddButton
          data-tour="add"
          // Already on the Add page: nothing more for it to do.
          disabled={view.name === "search"}
          aria-current={view.name === "search" ? "page" : undefined}
          // Then it wears the accent tint, as the Dashboard button does there.
          className="disabled:cursor-default disabled:bg-accent-soft disabled:text-accent-hover disabled:opacity-100 disabled:hover:bg-accent-soft"
          onClick={() => showView({ name: "search" })}
        />
      </div>
    </header>
  );
}
