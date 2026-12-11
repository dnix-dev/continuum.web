"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Marquee } from "@/components/ui/Marquee";

/**
 * A page in the sidebar's navigation: icon, name and how many, as a 42px
 * rounded row. Active it takes the accent tint and a marker on the edge; in
 * the rail it is a 40px square holding the icon alone.
 */
export function SidebarLink({
  icon,
  label,
  count,
  active,
  collapsed,
  onSelect,
}: {
  icon: ReactNode;
  label: string;
  /** Shown on the right when opened; left out when it isn't known. */
  count?: number;
  active: boolean;
  collapsed: boolean;
  onSelect: () => void;
}) {
  return (
    <div className="relative">
      {active && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-[4px] bg-accent",
            collapsed ? "-left-4" : "-left-3",
          )}
        />
      )}
      <button
        type="button"
        onClick={onSelect}
        aria-label={collapsed ? label : undefined}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center rounded-md transition-colors duration-150 outline-none focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none [&_svg]:size-[19px]",
          collapsed
            ? "mx-auto size-10 justify-center"
            : "h-[42px] w-full gap-3 px-3 text-[0.9375rem]",
          active
            ? "bg-accent-soft font-semibold text-accent-hover"
            : "font-medium text-secondary hover:bg-hover hover:text-primary",
        )}
      >
        {icon}
        {/* One line always, so it can't wrap while the sidebar is partway open. */}
        {!collapsed && (
          <span className="min-w-0 whitespace-nowrap">
            <Marquee>{label}</Marquee>
          </span>
        )}
        {!collapsed && count !== undefined && (
          <span
            aria-hidden="true"
            className={cn(
              "ml-auto rounded-full px-2 py-px text-[0.75rem] leading-[18px] font-bold tabular-nums",
              active
                ? "bg-surface text-accent-hover"
                : "bg-selected text-muted",
            )}
          >
            {count}
          </span>
        )}
      </button>
    </div>
  );
}
