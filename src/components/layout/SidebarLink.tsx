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
        "flex items-center transition-colors duration-(--dur-fast) ease-(--ease)",
        collapsed
          ? "mx-auto size-11 justify-center rounded-full"
          : "min-h-11 w-full gap-3 rounded-md px-3 font-medium",
        active ? "bg-accent-soft" : "hover:bg-hover",
      )}
    >
      {icon}
      {!collapsed && label}
    </button>
  );
}
