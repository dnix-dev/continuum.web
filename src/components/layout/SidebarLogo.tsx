"use client";

import { Wordmark } from "@/components/brand/logo";
import { LogoMark } from "@/components/brand/logo-mark";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";

/**
 * The app's logo and name at the top of the sidebar, which go to the Dashboard
 * (and are just the logo while you are on it). Only the mark in the icon strip.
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

  const className = cn(
    // No hover effect: it is the logo, which also happens to go home.
    "flex min-h-11 items-center gap-2.5 rounded-md px-2",
    // The mark sits at the same place whether or not the name shows.
    collapsed && "w-11",
  );
  const contents = (
    <>
      <LogoMark size={32} />
      {!collapsed && <Wordmark size="md" />}
    </>
  );

  // Already on the Dashboard, so there is nowhere to go: plain, not a button.
  if (view.name === "home") {
    return <div className={className}>{contents}</div>;
  }

  return (
    <button
      type="button"
      aria-label="Continuum dashboard"
      title="Dashboard"
      onClick={() => {
        showView({ name: "home" });
        onNavigate?.();
      }}
      className={className}
    >
      {contents}
    </button>
  );
}
