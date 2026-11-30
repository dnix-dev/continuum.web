"use client";

import { SearchIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { libraryRows } from "@/lib/group";
import { typeLabel } from "@/lib/mediaTypes";
import { LibraryItem } from "./LibraryItem";

export function SidebarLibrary({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { library, groups } = useLibrary();
  const { view, showView } = useView();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="px-3">
        {/* Looks like a search field, but opens the Search view. */}
        <button
          type="button"
          aria-label="Search / Add"
          title={collapsed ? "Search / Add" : undefined}
          aria-current={view.name === "search" ? "page" : undefined}
          className={cn(
            "flex min-h-11 w-full items-center gap-2 rounded-md border border-border bg-surface px-3 text-body text-muted transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover hover:text-secondary aria-[current=page]:border-accent aria-[current=page]:text-primary",
            collapsed && "justify-center px-0",
          )}
          onClick={() => {
            showView({ name: "search" });
            onNavigate?.();
          }}
        >
          <SearchIcon />
          {!collapsed && "Search / Add"}
        </button>
      </div>

      <nav aria-label="Library" className="min-h-0 flex-1 overflow-y-auto px-3">
        <ul className="flex flex-col gap-1 py-1">
          {libraryRows(library, groups).map((row) => {
            const id = row.kind === "item" ? row.item.id : row.id;
            const { title, detail } =
              row.kind === "item"
                ? {
                    title: row.item.title,
                    detail: [typeLabel(row.item.type), row.item.year]
                      .filter(Boolean)
                      .join(" · "),
                  }
                : {
                    title: row.name,
                    detail: `Group · ${row.members.length} ${row.members.length === 1 ? "title" : "titles"}`,
                  };
            const open = () => {
              showView(
                row.kind === "item"
                  ? { name: "media", id }
                  : { name: "group", id },
              );
              onNavigate?.();
            };
            const active =
              row.kind === "item"
                ? view.name === "media" && view.id === id
                : (view.name === "group" && view.id === id) ||
                  (view.name === "media" &&
                    row.members.some((member) => member.id === view.id));

            return (
              <li key={id}>
                <LibraryItem
                  posterId={id}
                  posterUrl={
                    row.kind === "item"
                      ? row.item.posterUrl
                      : row.members.find((m) => m.posterUrl)?.posterUrl
                  }
                  title={title}
                  detail={detail}
                  active={active}
                  collapsed={collapsed}
                  onSelect={open}
                />
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
