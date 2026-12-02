"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A page link at the top of the sidebar: icon and name, or the icon alone in the strip. */
export function SidebarLink({
  icon,
  label,
  active,
  collapsed,
  onSelect,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  collapsed: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={collapsed ? label : undefined}
      title={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        // The icon is fixed to the left in both states, so it doesn't move.
        "flex min-h-11 w-full items-center gap-3 rounded-full px-3.5 font-medium transition-colors duration-(--dur-fast) ease-(--ease)",
        active ? "bg-accent-soft" : "hover:bg-hover",
      )}
    >
      {icon}
      {/* One line always, so it can't wrap and grow taller while the sidebar is
          partway open. */}
      {!collapsed && (
        <span className="truncate whitespace-nowrap">{label}</span>
      )}
    </button>
  );
}
