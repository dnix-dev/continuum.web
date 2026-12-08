"use client";

import {
  HomeIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";

const CENTRED: Partial<Record<string, string>> = {
  search: "Add",
  categories: "Categories",
  monthly: "Monthly",
  settings: "Settings",
};

export function MobileTopBar({
  onOpenMenu,
  onOpenSearch,
}: {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}) {
  const { view, showView } = useView();

  // Pages named here, in the middle; their own headings are hidden.
  // All Library, a category and Groups; one group's page names itself.
  const library =
    view.name === "library" && (!view.group || view.group === "any")
      ? view
      : undefined;
  const type = library?.type && typeLabel(library.type);
  const [centred, subtitle] = !library
    ? [CENTRED[view.name]]
    : library.group
      ? ["Groups", "Every group in your library"]
      : type
        ? [type, `Your ${type} titles`]
        : ["All Library", "Everything in your library"];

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
        <p
          aria-hidden={centred ? true : undefined}
          className={cn(
            "min-w-0 flex-1 truncate font-semibold",
            centred && "text-center",
          )}
        >
          {view.name === "home" && "Dashboard"}
          {centred}
          {subtitle && (
            <span className="block truncate text-[12px] leading-4 font-normal text-secondary">
              {subtitle}
            </span>
          )}
        </p>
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
