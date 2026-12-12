"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { FirstVisitTour } from "@/components/tour/FirstVisitTour";
import { Drawer } from "@/components/ui/Drawer";
import { MenuOpenProvider } from "@/context/MenuOpenContext";
import { SkipLink } from "@/components/ui/SkipLink";
import { DesktopSidebar } from "./DesktopSidebar";
import { DesktopTopBar } from "./DesktopTopBar";
import { InstallSuggestion } from "./InstallSuggestion";
import { MainPane } from "./MainPane";
import { MobileSearch } from "./MobileSearch";
import { MobileTopBar } from "./MobileTopBar";
import { SaveError } from "./SaveError";
import { Sidebar } from "./Sidebar";
import { useEdgeSwipe } from "./useEdgeSwipe";
import { useSidebarOpening } from "./useSidebarOpening";
import { useSidebarPin } from "./useSidebarPin";
import { useViewTitle } from "./useViewTitle";

const DESKTOP_QUERY = "(min-width: 1024px)";

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [pinned, setPinned] = useSidebarPin();
  const opening = useSidebarOpening();
  const title = useViewTitle();

  // iPhones open the keyboard only for a box focused during the tap itself, so
  // the panel is drawn at once rather than on the next render.
  const openSearch = () => {
    flushSync(() => setSearchOpen(true));
    document
      .querySelector<HTMLElement>("[data-library-search]")
      ?.focus({ preventScroll: true });
  };

  // A swipe in from the left edge opens the menu, on phones.
  useEdgeSwipe(!drawerOpen && !searchOpen, () => {
    if (!window.matchMedia(DESKTOP_QUERY).matches) setDrawerOpen(true);
  });

  // Stops the browser's own sideways swipe from going back a page while using
  // the app. The device's edge gesture itself can't be switched off by a page.
  useEffect(() => {
    const root = document.documentElement;
    root.style.overscrollBehaviorX = "none";
    return () => {
      root.style.overscrollBehaviorX = "";
    };
  }, []);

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
    <MenuOpenProvider value={drawerOpen}>
      <div className="relative flex h-dvh overflow-hidden">
        <SkipLink />
        <SaveError />
        <InstallSuggestion />
        <FirstVisitTour />
        <DesktopSidebar pinned={pinned} opening={opening} />

        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} title="Menu">
          <Sidebar onClose={() => setDrawerOpen(false)} />
        </Drawer>

        <MobileSearch open={searchOpen} onOpenChange={setSearchOpen} />

        <div className="flex min-w-0 flex-1 flex-col">
          <DesktopTopBar
            pinned={pinned}
            opening={opening}
            onToggle={() => setPinned(!pinned)}
          />
          <MobileTopBar
            onOpenMenu={() => setDrawerOpen(true)}
            onOpenSearch={openSearch}
          />
          <MainPane />
        </div>
      </div>
    </MenuOpenProvider>
  );
}
