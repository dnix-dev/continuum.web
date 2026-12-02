"use client";

import { Wordmark } from "@/components/brand/logo";
import { LogoMark } from "@/components/brand/logo-mark";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";

/** The app name, which goes to the Dashboard. Only the mark in the icon strip. */
export function HomeLogo({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { view, showView } = useView();

  return (
    <button
      type="button"
      aria-label="Continuum dashboard"
      title="Dashboard"
      aria-current={view.name === "home" ? "page" : undefined}
      onClick={() => {
        showView({ name: "home" });
        onNavigate?.();
      }}
      className={cn(
        "flex min-h-11 items-center gap-2.5 rounded-md transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover",
        // The mark sits at the same place whether or not the name shows.
        collapsed ? "w-11 px-2" : "px-2",
      )}
    >
      <LogoMark size={32} />
      {!collapsed && <Wordmark size="md" />}
    </button>
  );
}
