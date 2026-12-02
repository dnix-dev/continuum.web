import {
  CalendarIcon,
  CategoryIcon,
  ClockIcon,
  LibraryIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { useState } from "react";
import { useLibrary } from "@/context/LibraryProvider";
import { newlyAddedRows } from "@/lib/group";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { LibraryList } from "./LibraryList";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarLink } from "./SidebarLink";

const SHARED_ROWS = 11;
const ADDED_ROWS = 3;
const MIN_RECENT = 6;

/**
 * Your list, shared by the desktop sidebar (an icon strip until opened) and the
 * mobile drawer. Searching and adding are in the top bar.
 */
export function Sidebar({
  collapsed = false,
  onClose,
}: {
  collapsed?: boolean;
  onClose?: () => void;
}) {
  const { view, showView } = useView();
  const goAdd = (words: string) => showView({ name: "search", query: words });
  const { library, groups } = useLibrary();
  // Read once when it opens, so the list doesn't change under the reader.
  const [now] = useState(() => Date.now());
  // The two lists share about eleven rows. "Newly added" takes what it has, up
  // to three, and "Recently updated" the rest, never fewer than six; with
  // nothing new it has ten.
  const added = Math.min(
    ADDED_ROWS,
    newlyAddedRows(library, groups, now).length,
  );
  const recentLimit = added ? Math.max(MIN_RECENT, SHARED_ROWS - added) : 10;

  return (
    <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <SidebarHeader collapsed={collapsed} onClose={onClose} />
      <div className="flex flex-col gap-0.5 px-3 pb-3">
        <SidebarLink
          icon={<LibraryIcon />}
          label="All library"
          active={view.name === "library" && !view.type}
          collapsed={collapsed}
          onSelect={() => {
            showView({ name: "library" });
            onClose?.();
          }}
        />
        <SidebarLink
          icon={<CategoryIcon />}
          label="Categories"
          active={
            view.name === "categories" ||
            (view.name === "library" && !!view.type)
          }
          collapsed={collapsed}
          onSelect={() => {
            showView({ name: "categories" });
            onClose?.();
          }}
        />
        <SidebarLink
          icon={<CalendarIcon />}
          label="Monthly"
          active={view.name === "monthly"}
          collapsed={collapsed}
          onSelect={() => {
            showView({ name: "monthly" });
            onClose?.();
          }}
        />
      </div>
      {/* One scrolling area for both lists. */}
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain",
          // Still scrolls; a bar would crowd the narrow strip.
          collapsed && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        {/* The whole lists: searching is done from the top bar. */}
        <LibraryList
          term=""
          mode="recent"
          heading="Recently updated"
          headingIcon={<ClockIcon />}
          // Enough to pick up where you were; the rest is in All library.
          limit={recentLimit}
          collapsed={collapsed}
          onNavigate={onClose}
          onAdd={goAdd}
        />
        <LibraryList
          term=""
          mode="added"
          now={now}
          heading="Newly added"
          headingIcon={<PlusIcon />}
          limit={ADDED_ROWS}
          collapsed={collapsed}
          onNavigate={onClose}
          onAdd={goAdd}
        />
      </div>
      <SidebarFooter collapsed={collapsed} onNavigate={onClose} />
    </div>
  );
}
