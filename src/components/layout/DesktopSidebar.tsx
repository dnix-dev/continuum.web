"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";
import { Sidebar } from "./Sidebar";
import type { SidebarOpening } from "./useSidebarOpening";

/**
 * From 1024px: pinned open it takes its own 288px and pushes the page; unpinned
 * it is a 72px rail that opens over the page, without moving it, while the
 * mouse stays on it or keyboard focus is inside, and shuts when they leave.
 * Escape shuts it and gives focus back to where it was.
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
  const box = useRef<HTMLDivElement>(null);
  // Where focus was before it came into the sidebar, for Escape to return to.
  const before = useRef<HTMLElement | null>(null);

  return (
    <aside
      aria-label="Sidebar"
      // Holds the room the sidebar takes; the page doesn't move on hover.
      className={cn(
        "relative z-20 hidden shrink-0 transition-[width] duration-[160ms] ease-(--ease) motion-reduce:transition-none lg:block",
        pinned ? "w-(--sidebar-w)" : "w-(--sidebar-w-collapsed)",
      )}
    >
      <div
        ref={box}
        // A finger can't hover; a tap there uses what it touched. A pressed
        // button means a drag is under way, which isn't a visit.
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" && event.buttons === 0)
            opening.enter();
        }}
        onPointerLeave={opening.leave}
        onFocus={(event) => {
          const from = event.relatedTarget;
          if (from instanceof HTMLElement && !box.current?.contains(from))
            before.current = from;
          if (!pinned) opening.openNow();
        }}
        onBlur={(event) => {
          if (!box.current?.contains(event.relatedTarget)) opening.leave();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || pinned || !opening.opened) return;
          event.preventDefault();
          opening.close();
          before.current?.focus();
        }}
        className={cn(
          "absolute inset-y-0 left-0 overflow-hidden border-r border-border transition-[width,box-shadow] duration-[160ms] ease-(--ease) motion-reduce:transition-none",
          open ? "w-(--sidebar-w)" : "w-(--sidebar-w-collapsed)",
          // Solid over the page, so what's under it doesn't show through.
          floating ? "bg-raised shadow-lg" : "bg-surface",
        )}
      >
        <Sidebar collapsed={!open} />
      </div>
    </aside>
  );
}
