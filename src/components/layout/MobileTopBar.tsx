"use client";

import {
  HomeIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { Marquee } from "@/components/ui/Marquee";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { categoriesIn } from "@/lib/libraryFilter";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";

const CENTRED: Partial<Record<string, string>> = {
  search: "Add",
  categories: "Categories",
  monthly: "Monthly",
  settings: "Settings",
};

/** "6 types · 44 titles in your library" */
function categoriesLine(titles: MediaItem[]) {
  const types = categoriesIn(titles).length;
  return `${types} ${types === 1 ? "type" : "types"} · ${titles.length} ${titles.length === 1 ? "title" : "titles"} in your library`;
}

export function MobileTopBar({
  onOpenMenu,
  onOpenSearch,
}: {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}) {
  const { view, showView } = useView();
  const { library: titles } = useLibrary();

  // Pages named here, in the middle; their own headings are hidden.
  // All Library, a category and Groups; one group's page names itself.
  const library =
    view.name === "library" && (!view.group || view.group === "any")
      ? view
      : undefined;
  const type = library?.type && typeLabel(library.type);
  const [centred, subtitle] = !library
    ? [
        CENTRED[view.name],
        view.name === "monthly"
          ? "What you watched and read, month by month."
          : view.name === "categories" && titles.length
            ? categoriesLine(titles)
            : undefined,
      ]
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
            // Tinted to say "back to the Dashboard"; plain on the Add page,
            // where the accent belongs to the Add button.
            className={
              view.name === "search"
                ? undefined
                : "bg-accent/15 text-accent hover:bg-accent/25 hover:text-accent"
            }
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
            "min-w-0 flex-1 font-semibold",
            centred && "text-center",
          )}
        >
          {(view.name === "home" || centred) && (
            <Marquee>
              {view.name === "home" && "Dashboard"}
              {centred}
            </Marquee>
          )}
          {subtitle && (
            // Slides to its end and back when it is wider than its space.
            <Marquee className="text-[12px] leading-4 font-normal text-secondary">
              {subtitle}
            </Marquee>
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
