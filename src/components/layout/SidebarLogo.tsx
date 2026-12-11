"use client";

import { Wordmark } from "@/components/brand/logo";
import { LogoMark } from "@/components/brand/logo-mark";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";

/**
 * The logo tile and "Continuum" at the top of the sidebar, a link to the
 * Dashboard. In the rail only the tile shows; the peek has both.
 */
export function SidebarLogo({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  /** Called after going to the Dashboard, to close the phone drawer. */
  onNavigate?: () => void;
}) {
  const { view, showView } = useView();

  return (
    <button
      type="button"
      aria-label="Continuum, go to the Dashboard"
      aria-current={view.name === "home" ? "page" : undefined}
      onClick={() => {
        showView({ name: "home" });
        onNavigate?.();
      }}
      className={cn(
        "flex items-center gap-2.5 rounded-md outline-none focus-visible:shadow-(--shadow-add-focus)",
        // The tile keeps the same place in the rail and when opened.
        collapsed && "mx-auto",
      )}
    >
      <LogoMark size={40} />
      {!collapsed && (
        <Wordmark
          size="md"
          className="text-[1.25rem] font-bold tracking-[-0.025em]"
        />
      )}
    </button>
  );
}
