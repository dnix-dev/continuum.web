import { CalendarIcon, CategoryIcon, LibraryIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { LibraryList } from "./LibraryList";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarLink } from "./SidebarLink";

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
  const hasTitles = useLibrary().library.length > 0;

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
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Always there, so the list doesn't drop when the sidebar opens; the
            strip has no room to show it, so it is only hidden there. */}
        {hasTitles && (
          <h2
            aria-hidden={collapsed}
            className={cn(
              "overflow-hidden px-4.5 pt-2 pb-1.5 text-caption font-medium whitespace-nowrap text-secondary",
              collapsed && "invisible",
            )}
          >
            Recently updated
          </h2>
        )}
        <LibraryList
          // The whole list: searching is done from the top bar.
          term=""
          // Ten is enough to pick up where you were; the rest is in All library.
          limit={10}
          collapsed={collapsed}
          onNavigate={onClose}
          onAdd={(words) => showView({ name: "search", query: words })}
        />
      </div>
      <SidebarFooter collapsed={collapsed} onNavigate={onClose} />
    </div>
  );
}
