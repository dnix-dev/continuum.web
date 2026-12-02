"use client";

import {
  HomeIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/ui/icons";
import { RefreshButton } from "./RefreshButton";
import { IconButton } from "@/components/ui/IconButton";
import { useView } from "@/context/ViewProvider";

export function MobileTopBar({
  onOpenMenu,
  onOpenSearch,
}: {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}) {
  const { view, showView } = useView();

  return (
    <header className="flex items-center gap-2 border-b border-border bg-glass px-2 pt-[env(safe-area-inset-top)] backdrop-blur-glass lg:hidden">
      <div className="flex min-h-14 min-w-0 flex-1 items-center gap-2">
        <IconButton label="Open menu" onClick={onOpenMenu}>
          <MenuIcon />
        </IconButton>
        {view.name !== "home" && (
          <IconButton
            label="Dashboard"
            className="bg-accent/15 text-accent hover:bg-accent/25 hover:text-accent"
            onClick={() => showView({ name: "home" })}
          >
            <HomeIcon />
          </IconButton>
        )}
        {/* Other screens name themselves just below; here it only keeps the
            buttons on the right. */}
        <p className="min-w-0 flex-1 truncate font-semibold">
          {view.name === "home" && "Dashboard"}
        </p>
        <RefreshButton />
        <IconButton label="Search library" onClick={onOpenSearch}>
          <SearchIcon />
        </IconButton>
        <IconButton
          label="Add title"
          aria-current={view.name === "search" ? "page" : undefined}
          className="aria-[current=page]:text-accent"
          onClick={() => showView({ name: "search" })}
        >
          <PlusIcon />
        </IconButton>
      </div>
    </header>
  );
}
