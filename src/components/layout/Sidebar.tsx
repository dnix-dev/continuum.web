import { useState } from "react";
import { CalendarIcon, CategoryIcon, LibraryIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { newlyAddedRows, recentRows } from "@/lib/group";
import { categoriesIn } from "@/lib/libraryFilter";
import { monthKeyOf, monthlyActivity } from "@/lib/monthly";
import { LibraryList } from "./LibraryList";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarLink } from "./SidebarLink";
import { SidebarSection } from "./SidebarSection";
import { useSidebarSections } from "./useSidebarSections";

const SHARED_ROWS = 11;
const ADDED_ROWS = 3;
const MIN_RECENT = 6;

/**
 * The sidebar, shared by the desktop (a 72px rail that opens over the page, or
 * 288px when pinned) and the phone's drawer. Four parts: the header and the
 * navigation stay put, the lists in the middle scroll, and the account stays
 * at the foot. Searching and adding are in the top bar.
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
  const { library, groups, lists } = useLibrary();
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
  const hasRecent = recentRows(library, groups).length > 0;
  const hasAdded = added > 0;
  // A folded section is folded in the rail too, so the rail and the peek always
  // list the same titles and the one you point at is still there when it opens.
  const { isOpen } = useSidebarSections();
  const showRecent = hasRecent && isOpen("recent");
  const showAdded = hasAdded && isOpen("added");
  // Lists have a place of their own, so they are easy to find among the titles.
  const hasLists = Object.keys(lists).length > 0;
  const showLists = hasLists && isOpen("lists");

  const counts = {
    library: library.length,
    categories: categoriesIn(library).length,
    // What was marked this month.
    monthly:
      monthlyActivity(library).months.find(
        (month) => month.key === monthKeyOf(new Date(now)),
      )?.titles.length ?? 0,
  };
  // One item is active at a time: a page here, a title below, or the account.
  const go = (target: Parameters<typeof showView>[0]) => () => {
    showView(target);
    onClose?.();
  };

  return (
    <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <SidebarHeader collapsed={collapsed} onClose={onClose} />
      <nav
        aria-label="Primary"
        data-tour="nav"
        className={cn("grid gap-1 py-1", !collapsed && "px-3")}
      >
        <SidebarLink
          icon={<LibraryIcon />}
          label="All Library"
          count={counts.library}
          // A group or a title is lit in the list below, not here.
          active={view.name === "library" && !view.type && !view.group}
          collapsed={collapsed}
          onSelect={go({ name: "library" })}
        />
        <SidebarLink
          icon={<CategoryIcon />}
          label="Categories"
          count={counts.categories}
          active={
            view.name === "categories" ||
            (view.name === "library" && (!!view.type || !!view.group))
          }
          collapsed={collapsed}
          onSelect={go({ name: "categories" })}
        />
        <SidebarLink
          icon={<CalendarIcon />}
          label="Monthly"
          count={counts.monthly}
          active={view.name === "monthly"}
          collapsed={collapsed}
          onSelect={go({ name: "monthly" })}
        />
      </nav>
      {/* The only part that scrolls. */}
      <div
        className={cn(
          "mt-2.5 min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto overscroll-contain border-t border-border pt-1.5 pb-4 [&::-webkit-scrollbar]:hidden",
          !collapsed && "px-3",
        )}
      >
        {collapsed ? (
          // The rail has no room for words: the two groups, one divider apart.
          <>
            {showRecent && (
              <LibraryList
                bare
                term=""
                mode="recent"
                limit={recentLimit}
                collapsed
                onNavigate={onClose}
                onAdd={goAdd}
              />
            )}
            {showRecent && showAdded && (
              <div
                aria-hidden="true"
                className="mx-auto my-1.5 h-px w-7 bg-border"
              />
            )}
            {showAdded && (
              <LibraryList
                bare
                term=""
                mode="added"
                now={now}
                limit={ADDED_ROWS}
                collapsed
                onNavigate={onClose}
                onAdd={goAdd}
              />
            )}
            {showLists && (showRecent || showAdded) && (
              <div
                aria-hidden="true"
                className="mx-auto my-1.5 h-px w-7 bg-border"
              />
            )}
            {showLists && (
              <LibraryList
                bare
                term=""
                mode="lists"
                collapsed
                onNavigate={onClose}
                onAdd={goAdd}
              />
            )}
          </>
        ) : (
          <>
            {hasRecent && (
              <SidebarSection
                name="recent"
                label="Recently updated"
                onSeeAll={go({ name: "library", sort: "updated" })}
              >
                <LibraryList
                  bare
                  term=""
                  mode="recent"
                  limit={recentLimit}
                  onNavigate={onClose}
                  onAdd={goAdd}
                />
              </SidebarSection>
            )}
            {hasAdded && (
              <SidebarSection
                name="added"
                label="Newly added"
                onSeeAll={go({ name: "library", sort: "added" })}
              >
                <LibraryList
                  bare
                  term=""
                  mode="added"
                  now={now}
                  limit={ADDED_ROWS}
                  onNavigate={onClose}
                  onAdd={goAdd}
                />
              </SidebarSection>
            )}
            {hasLists && (
              <SidebarSection name="lists" label="Lists">
                <LibraryList
                  bare
                  term=""
                  mode="lists"
                  onNavigate={onClose}
                  onAdd={goAdd}
                />
              </SidebarSection>
            )}
          </>
        )}
      </div>
      <SidebarFooter collapsed={collapsed} onNavigate={onClose} />
    </div>
  );
}
