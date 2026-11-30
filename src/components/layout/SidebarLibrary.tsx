"use client";

import { useState } from "react";
import { useView } from "@/context/ViewProvider";
import { LibraryList } from "./LibraryList";
import { SidebarSearch } from "./SidebarSearch";

export function SidebarLibrary({
  collapsed,
  showSearch,
  onNavigate,
  onExpand,
}: {
  collapsed: boolean;
  showSearch: boolean;
  onNavigate?: () => void;
  onExpand?: () => void;
}) {
  const { view, showView } = useView();
  const [query, setQuery] = useState("");
  const [focusSearch, setFocusSearch] = useState(false);
  // The icon strip has no box, so nothing is filtered there.
  const term = collapsed ? "" : query.trim();

  const add = (words?: string) => {
    showView({ name: "search", query: words });
    onNavigate?.();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {showSearch && (
        <SidebarSearch
          collapsed={collapsed}
          value={query}
          onChange={setQuery}
          autoFocus={focusSearch}
          onFocus={() => setFocusSearch(false)}
          onExpand={() => {
            setFocusSearch(true);
            onExpand?.();
          }}
          adding={view.name === "search"}
          onAdd={() => add()}
        />
      )}

      <LibraryList
        term={term}
        collapsed={collapsed}
        onNavigate={onNavigate}
        onAdd={add}
      />
    </div>
  );
}
