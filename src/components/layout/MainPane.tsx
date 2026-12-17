"use client";

import { useEffect, useRef } from "react";
import { PullToRefresh } from "@/components/layout/PullToRefresh";
import { BackToTop } from "@/components/layout/BackToTop";
import { GroupView } from "@/components/views/GroupView";
import { MonthlyView } from "@/components/views/MonthlyView";
import { LibraryView } from "@/components/views/LibraryView";
import { CategoriesView } from "@/components/views/CategoriesView";
import { HomeView } from "@/components/views/HomeView";
import { MediaView } from "@/components/views/MediaView";
import { SearchView } from "@/components/views/SearchView";
import { SettingsView } from "@/components/views/SettingsView";
import { useLibrary } from "@/context/LibraryProvider";
import { useView, type View } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";

function renderView(view: View) {
  switch (view.name) {
    case "home":
      return <HomeView />;
    case "library":
      // A new type starts the filters afresh.
      return (
        <LibraryView
          key={`${view.type ?? "all"}|${view.group ?? "all"}|${view.sort ?? ""}`}
          type={view.type}
          group={view.group}
          sort={view.sort}
        />
      );
    case "categories":
      return <CategoriesView />;
    case "monthly":
      return <MonthlyView />;
    case "search":
      return (
        <SearchView
          groupId={view.groupId}
          newGroup={view.newGroup}
          collectionId={view.collectionId}
          initialQuery={view.query}
        />
      );
    case "group":
      return <GroupView key={view.id} id={view.id} />;
    case "media":
      return <MediaView key={view.id} id={view.id} />;
    case "settings":
      return <SettingsView />;
  }
}

export function MainPane() {
  const { view, replaceView } = useView();
  const { library, groups } = useLibrary();
  const mainRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previousView = useRef(view);

  // An address for a title or group that is gone (deleted, or someone else's)
  // goes to the Dashboard instead of showing a blank page.
  const missing =
    (view.name === "media" && !library.some((item) => item.id === view.id)) ||
    (view.name === "group" && !(view.id in groups));
  useEffect(() => {
    if (missing) replaceView({ name: "home" });
  }, [missing, replaceView]);

  // A view change can remove the control that was used (a dashboard card, say).
  // Focus then moves to the new content instead of being lost.
  useEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    if (document.activeElement === document.body) mainRef.current?.focus();
  }, [view]);

  return (
    <>
      <main
        ref={mainRef}
        id="content"
        tabIndex={-1}
        // `isolate`: nothing layered inside the page can rise above the menu.
        // `relative`: the page's hidden screen-reader text (one in every list row) is
        // placed against this box and scrolls with it. Without it, that text is
        // placed against the whole window and gives the document its own scrollbar.
        className="relative isolate min-h-0 flex-1 overflow-y-auto overscroll-y-contain outline-hidden"
      >
        <PullToRefresh scrollRef={mainRef} contentRef={contentRef} />
        <div
          ref={contentRef}
          data-page-container
          className={cn(
            "mx-auto w-full p-4 lg:p-8",
            // Only the dashboard fills the screen with columns of cards; the rest
            // read as one.
            view.name !== "home" && "min-[1025px]:max-w-3xl",
            // On desktop every other page takes 90% of the space,
            // and never less than the narrow ones get.
            (view.name === "search" ||
              view.name === "media" ||
              view.name === "group" ||
              view.name === "library" ||
              view.name === "categories" ||
              view.name === "monthly" ||
              view.name === "settings") &&
              "lg:max-w-[max(48rem,90%)]",
          )}
        >
          {renderView(view)}
        </div>
      </main>
      <BackToTop scrollRef={mainRef} />
    </>
  );
}
