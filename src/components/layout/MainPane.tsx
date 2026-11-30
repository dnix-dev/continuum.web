"use client";

import { useEffect, useRef } from "react";
import { GroupView } from "@/components/views/GroupView";
import { HomeView } from "@/components/views/HomeView";
import { MediaView } from "@/components/views/MediaView";
import { SearchView } from "@/components/views/SearchView";
import { SettingsView } from "@/components/views/SettingsView";
import { useView, type View } from "@/context/ViewProvider";

function renderView(view: View) {
  switch (view.name) {
    case "home":
      return <HomeView />;
    case "search":
      return <SearchView groupId={view.groupId} />;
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
      className="min-h-0 flex-1 overflow-y-auto outline-hidden"
    >
      <div className="mx-auto w-full max-w-3xl px-4 py-6 lg:px-8 lg:py-10">
        {renderView(view)}
      </div>
    </main>
  );
}
