"use client";

import { useEffect, useRef } from "react";
import { GroupView } from "@/components/views/GroupView";
import { MonthlyView } from "@/components/views/MonthlyView";
import { LibraryView } from "@/components/views/LibraryView";
import { CategoriesView } from "@/components/views/CategoriesView";
import { HomeView } from "@/components/views/HomeView";
import { MediaView } from "@/components/views/MediaView";
import { SearchView } from "@/components/views/SearchView";
import { SettingsView } from "@/components/views/SettingsView";
import { useView, type View } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";

function renderView(view: View) {
  switch (view.name) {
    case "home":
      return <HomeView />;
    case "library":
      // A new type starts the filters afresh.
      return <LibraryView key={view.type ?? "all"} type={view.type} />;
    case "categories":
      return <CategoriesView />;
    case "monthly":
      return <MonthlyView />;
    case "search":
      return (
        <SearchView
          // New words start the screen afresh.
          key={view.query}
          groupId={view.groupId}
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
  const { view } = useView();
  const mainRef = useRef<HTMLElement>(null);
  const previousView = useRef(view);

  // A view change can remove the control that was used (a dashboard card, say).
  // Focus then moves to the new content instead of being lost.
  useEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    if (document.activeElement === document.body) mainRef.current?.focus();
  }, [view]);

  return (
    <main
      ref={mainRef}
      id="content"
      tabIndex={-1}
      // `isolate`: nothing layered inside the page can rise above the menu.
      className="isolate min-h-0 flex-1 overflow-y-auto outline-hidden"
    >
      <div
        className={cn(
          "mx-auto w-full px-4 py-6 lg:px-8 lg:py-10",
          // The dashboard and Add fill the screen with columns of cards; others
          // read as one.
          view.name !== "home" && view.name !== "search" && "max-w-3xl",
          // A title's, group's or the library's page takes 85% of the space on desktop, and
          // never less than the others get.
          (view.name === "media" ||
            view.name === "group" ||
            view.name === "library" ||
            view.name === "categories" ||
            view.name === "monthly") &&
            "lg:max-w-[max(48rem,85%)]",
        )}
      >
        {renderView(view)}
      </div>
    </main>
  );
}
