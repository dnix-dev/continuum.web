"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Drawer } from "@/components/ui/Drawer";
import { SkipLink } from "@/components/ui/SkipLink";
import { cn } from "@/lib/cn";
import { MainPane } from "./MainPane";
import { MobileSearch } from "./MobileSearch";
import { MobileTopBar } from "./MobileTopBar";
import { SaveError } from "./SaveError";
import { Sidebar } from "./Sidebar";
import { useViewTitle } from "./useViewTitle";

const DESKTOP_QUERY = "(min-width: 1024px)";

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const title = useViewTitle();

  // iPhones open the keyboard only for a box focused during the tap itself, so
  // the panel is drawn at once rather than on the next render.
  const openSearch = () => {
    flushSync(() => setSearchOpen(true));
    document
      .querySelector<HTMLElement>("[data-library-search]")
      ?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (title) document.title = `${title} · Continuum`;
  }, [title]);

  // Widening the window past the breakpoint must not leave a phone panel open.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const close = () => {
      if (!query.matches) return;
      setDrawerOpen(false);
      setSearchOpen(false);
    };
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, []);

  return (
    <div className="flex h-dvh overflow-hidden">
      <SkipLink />
      <SaveError />
      <aside
        aria-label="Sidebar"
        className={cn(
          "hidden shrink-0 border-r border-border bg-glass backdrop-blur-glass transition-[width] duration-(--dur-base) ease-(--ease) lg:block",
          collapsed ? "w-(--sidebar-w-collapsed)" : "w-(--sidebar-w)",
        )}
      >
        <Sidebar
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
        />
      </aside>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} title="Menu">
        <Sidebar onClose={() => setDrawerOpen(false)} />
      </Drawer>

      <MobileSearch open={searchOpen} onOpenChange={setSearchOpen} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar
          onOpenMenu={() => setDrawerOpen(true)}
          onOpenSearch={openSearch}
        />
        <MainPane />
      </div>
    </div>
  );
}
