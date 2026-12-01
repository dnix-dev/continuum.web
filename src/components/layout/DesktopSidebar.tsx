"use client";

import { cn } from "@/lib/cn";
import { Sidebar } from "./Sidebar";
import type { SidebarOpening } from "./useSidebarOpening";

/**
 * From 1024px: a strip of icons that opens over the page while the mouse is on
 * it. Kept open, it takes its own room and stays.
 */
export function DesktopSidebar({
  pinned,
  opening,
}: {
  pinned: boolean;
  opening: SidebarOpening;
}) {
  const open = pinned || opening.opened;
  const floating = open && !pinned;

  return (
    <aside
      aria-label="Sidebar"
      // Holds the room the sidebar takes; the page doesn't move on hover.
      className={cn(
        "relative z-20 hidden shrink-0 transition-[width] duration-(--dur-base) ease-(--ease) lg:block",
        pinned ? "w-(--sidebar-w)" : "w-(--sidebar-w-collapsed)",
      )}
    >
      <div
        // A finger can't hover; a tap there uses what it touched.
        onPointerEnter={(e) => e.pointerType === "mouse" && opening.enter()}
        onPointerLeave={opening.leave}
        className={cn(
          "absolute inset-y-0 left-0 overflow-hidden border-r border-border transition-[width,box-shadow] duration-(--dur-base) ease-(--ease)",
          open ? "w-(--sidebar-w)" : "w-(--sidebar-w-collapsed)",
          // Solid over the page, so what's under it doesn't show through.
          floating ? "bg-raised shadow-lg" : "bg-glass backdrop-blur-glass",
        )}
      >
        <Sidebar collapsed={!open} />
      </div>
    </aside>
  );
}
