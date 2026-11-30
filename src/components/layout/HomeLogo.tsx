"use client";

import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";

/** The app name, which goes to the Dashboard. Shortened to "C" in the icon strip. */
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
        "flex min-h-11 items-center rounded-md text-title font-semibold transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover",
        collapsed ? "w-11 justify-center" : "px-2",
      )}
    >
      {collapsed ? "C" : "Continuum"}
    </button>
  );
}
