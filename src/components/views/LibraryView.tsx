"use client";

import { cn } from "@/lib/cn";
import { groupsOf, inGroup } from "@/lib/membership";
import { useCallback, useEffect, useRef, useState } from "react";
import { ClearFiltersButton } from "@/components/library/clear-filters-button";
import { LibraryList } from "@/components/library/library-list";
import { FilteredEmpty } from "@/components/library/filtered-empty";
import { FilterChips } from "@/components/library/filter-chips";
import { useActiveFilters } from "@/components/library/use-active-filters";
import { useGridColumns, wholeRows } from "@/components/library/useGridColumns";
import { LayoutToggle } from "./LayoutToggle";
import { StatusSwitch } from "./StatusSwitch";
import { TitleGrid } from "./TitleGrid";
import { useLayoutChoice } from "./useLibraryLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { GroupBanner } from "@/components/library/group-banner";
import { GroupGrid } from "./GroupGrid";
import { GroupList } from "./GroupList";
import { Pagination } from "@/components/library/pagination";
import { usePageSize } from "@/components/library/usePageSize";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import {
  CalendarIcon,
  FilterIcon,
  FolderIcon,
  SortIcon,
} from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import {
  filterLibrary,
  groupsIn,
  matchesStatus,
  NO_FILTER,
  tagsIn,
  typesIn,
  yearsIn,
  type LibraryFilter,
  type SortOrder,
  type StatusFilter,
} from "@/lib/libraryFilter";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem, MediaType } from "@/types/media";

const SORTS: { value: SortOrder; label: string }[] = [
  { value: "updated", label: "Recently updated" },
  { value: "added", label: "Recently added" },
  { value: "az", label: "A to Z" },
  { value: "za", label: "Z to A" },
  { value: "year-new", label: "Year, newest first" },
  { value: "year-old", label: "Year, oldest first" },
];

/** Every title you have, narrowed by how far along it is, its type and its year. */
export function LibraryView({
  type,
  group,
  sort,
}: {
  type?: MediaType;
  /** Starts filtered to one group's id; "any" opens the Groups page. */
  group?: string;
  /** Starts sorted by when titles were added or last updated. */
  sort?: "added" | "updated";
}) {
  const { library, groups } = useLibrary();
  const { showView } = useView();
  const [layout] = useLayoutChoice("library");
  const [filter, setFilter] = useState<LibraryFilter>({
    ...NO_FILTER,
    type: type ?? "all",
    group: group ?? "all",
    sort: sort ?? NO_FILTER.sort,
  });
  // The Groups page counts and filters groups, not titles: a group is at the
  // stage its titles are at together, as its tile says.
  // Decided by how the page was opened, not by the menu: picking "Any group"
  // on All Library only filters its titles.
  const groupsPage = group === "any";
  // A category's page is that category, as the Groups page is the groups: the
  // menus that would widen or change it are not offered.
  const categoryPage = Boolean(type);
  const fixedPage = groupsPage || categoryPage;
  // What the counts are of: the category's titles, not the whole library.
  const scope = categoryPage
    ? library.filter((item) => item.type === type)
    : library;
  const [pageSize, setPageSize] = usePageSize();
  // The page you are on belongs to the filters and size it was chosen under:
  // change either and it is the first page again.
  const [pageAt, setPageAt] = useState({ key: "", page: 1 });
  const pageKey = `${JSON.stringify(filter)}:${pageSize}`;
  const shown = filterLibrary(
    library,
    groupsPage ? { ...filter, status: "all" } : filter,
  );
  // What is filtered, worked out from the filter itself. Sorting is not a
  // filter, so it never counts.
  const { active, count, clear, clearAll } = useActiveFilters(
    filter,
    setFilter,
    groups,
  );
  const groupList = groupsIn(library, groups);
  const tagList = tagsIn(library);
  // The groups that have a title in what is shown, in the order they first appear.
  const groupTiles = groupList.length
    ? [...new Set(shown.flatMap((item) => groupsOf(item)))].flatMap((id) =>
        groups[id]
          ? [
              {
                id,
                name: groups[id],
                items: library.filter((item) => inGroup(item, id)),
              },
            ]
          : [],
      )
    : [];
  const tilesAtStage = (status: StatusFilter) =>
    groupTiles.filter(
      (tile) =>
        status === "all" ||
        matchesStatus(
          { entries: tile.items.flatMap((item) => item.entries) } as MediaItem,
          status,
        ),
    );
  // Named for where you came from (Categories, a group), as the sidebar is,
  // and fixed while you change the filters.
  const heading =
    group === "any"
      ? { title: "Groups", subtitle: "Every group in your library" }
      : group && groups[group]
        ? { title: groups[group], subtitle: "A group in your library" }
        : type
          ? {
              title: typeLabel(type),
              subtitle: `Your ${typeLabel(type)} titles`,
            }
          : { title: "All Library", subtitle: "Everything in your library" };
  const listTop = useRef<HTMLDivElement>(null);
  // A grid's page is whole rows of however many tiles fit across it now.
  const [gridEl, setGridEl] = useState<HTMLDivElement | null>(null);
  const setListTop = useCallback((element: HTMLDivElement | null) => {
    listTop.current = element;
    setGridEl(element);
  }, []);
  const columns = useGridColumns(gridEl);
  const gridSize = wholeRows(pageSize, columns);
  const paged = paginate(
    shown,
    pageAt.key === pageKey ? pageAt.page : 1,
    layout === "list" ? pageSize : gridSize,
  );
  const tiles = tilesAtStage(filter.status);
  const pagedTiles = paginate(
    tiles,
    pageAt.key === pageKey ? pageAt.page : 1,
    gridSize,
  );
  const toolbar = useRef<HTMLDivElement>(null);
  // Where focus goes when the last chip is removed: the first control.
  const focusToolbar = useCallback(
    () =>
      toolbar.current
        ?.querySelector<HTMLElement>("[role=tab][aria-selected=true]")
        ?.focus(),
    [],
  );

  // Shift+X clears every filter, unless typing or picking.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!event.shiftKey || event.key.toLowerCase() !== "x") return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.closest("[role=listbox],[role=menu],[role=combobox]"))
      )
        return;
      if (document.querySelector("[aria-modal='true']")) return;
      if (!count || fixedPage) return;
      event.preventDefault();
      clearAll();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [count, clearAll, fixedPage]);

  if (!library.length) {
    return (
      <EmptyState
        title="Your library is empty"
        description="Add what you are watching or reading and it will be listed here."
        action={
          <Button onClick={() => showView({ name: "search" })}>
            Add a title
          </Button>
        }
      />
    );
  }

  const statusCounts: Record<StatusFilter, number> = groupsPage
    ? {
        all: groupTiles.length,
        ongoing: tilesAtStage("ongoing").length,
        done: tilesAtStage("done").length,
        new: tilesAtStage("new").length,
      }
    : {
        all: scope.length,
        ongoing: scope.filter((item) => matchesStatus(item, "ongoing")).length,
        done: scope.filter((item) => matchesStatus(item, "done")).length,
        new: scope.filter((item) => matchesStatus(item, "new")).length,
      };

  return (
    // One column, one left edge: the header, the controls, the chips and the
    // titles all start at the same place.
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-5">
      <header
        className={cn(
          "flex flex-col gap-1.5",
          // Nothing shows here then, so it takes no room either.
          (!group || groupsPage) && "max-lg:sr-only",
        )}
      >
        <h1
          className={cn(
            "text-[1.875rem] leading-tight font-bold tracking-tight",
            // Below 1024px the top bar names All Library, categories and Groups.
            (!group || groupsPage) && "max-lg:sr-only",
          )}
        >
          {heading.title}
        </h1>
        <p
          className={cn(
            "text-[0.9375rem] text-secondary",
            (!group || groupsPage) && "max-lg:sr-only",
          )}
        >
          {heading.subtitle}
        </p>
      </header>

      {/* Below 1024px the rows merge: tabs, then the filters, Sort and the
          switch on one line. */}
      <div
        ref={toolbar}
        className="mb-2 flex flex-col gap-4 max-lg:flex-row max-lg:flex-wrap max-lg:items-center max-lg:gap-x-1 max-lg:gap-y-3"
      >
        {/* The same arrangement as the Monthly page: tabs on the left, sort
            and the list / grid switch on the right. */}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 max-lg:contents">
          <StatusSwitch
            value={filter.status}
            onChange={(status) => setFilter({ ...filter, status })}
            counts={statusCounts}
          />
          <div className="ml-auto flex items-center gap-3 max-lg:contents">
            <div className="max-lg:order-1 max-lg:ml-auto lg:w-64 max-lg:[&_[role=combobox]]:!h-7 max-lg:[&_[role=combobox]]:gap-1 max-lg:[&_[role=combobox]]:px-2 max-lg:[&_[role=combobox]]:text-[12px] max-lg:[&_[role=combobox]>span:first-child]:gap-1 max-lg:[&_[role=combobox]>span:first-child>span:last-child]:sr-only max-lg:[&_[role=combobox]_svg]:size-3 max-sm:[&_[role=combobox]>span:first-child>span[aria-hidden]]:hidden">
              <Select
                prefix="Sort"
                size="lg"
                leadingIcon={<SortIcon />}
                aria-label="Sort by"
                value={filter.sort}
                onValueChange={(next) =>
                  setFilter({ ...filter, sort: next as SortOrder })
                }
                options={SORTS}
              />
            </div>
            <div className="max-lg:order-1 max-lg:[&_button]:!size-6 max-lg:[&_button_svg]:!size-3">
              <LayoutToggle />
            </div>
          </div>
        </div>
        {/* What to show: the filters, in a row of their own. Pages fixed to a category or the groups
            have neither. */}
        {!fixedPage && (
          <div className="flex flex-wrap items-center gap-3 max-lg:contents max-lg:[&>:not(.max-w-full)]:order-2 max-lg:[&_[role=combobox]]:!h-7 max-lg:[&_[role=combobox]]:gap-1 max-lg:[&_[role=combobox]]:px-2 max-lg:[&_[role=combobox]]:text-[12px] max-lg:[&_[role=combobox]>span:first-child]:gap-1 max-lg:[&_[role=combobox]>span:first-child>span:last-child]:sr-only max-lg:[&_[role=combobox]_svg]:size-3 max-sm:[&_[role=combobox]>span:first-child>span[aria-hidden]]:hidden">
            {!fixedPage && (
              <div className="max-w-full lg:w-56">
                <Select
                  prefix="Type"
                  active={filter.type !== "all"}
                  leadingIcon={<FilterIcon />}
                  aria-label="Type"
                  value={filter.type}
                  onValueChange={(next) =>
                    setFilter({
                      ...filter,
                      type: next as LibraryFilter["type"],
                    })
                  }
                  options={[
                    { value: "all", label: "All", count: library.length },
                    ...typesIn(library).map((type) => ({
                      ...type,
                      count: library.filter((item) => item.type === type.value)
                        .length,
                    })),
                  ]}
                />
              </div>
            )}
            {!fixedPage && (
              <div className="max-w-full lg:w-56">
                <Select
                  prefix="Year"
                  active={filter.year !== "all"}
                  leadingIcon={<CalendarIcon />}
                  aria-label="Year"
                  value={filter.year}
                  onValueChange={(next) => setFilter({ ...filter, year: next })}
                  options={[
                    { value: "all", label: "All", count: library.length },
                    ...yearsIn(library).map((year) => ({
                      value: year,
                      label: year,
                      count: library.filter(
                        (item) => String(item.year) === year,
                      ).length,
                    })),
                  ]}
                />
              </div>
            )}
            {/* In the Groups view the tiles are the list of groups, so no menu. */}
            {groupList.length > 0 && !fixedPage && (
              <div className="max-w-full lg:w-56">
                <Select
                  prefix="Group"
                  active={filter.group !== "all"}
                  leadingIcon={<FolderIcon />}
                  aria-label="Group"
                  value={filter.group}
                  onValueChange={(next) =>
                    setFilter({ ...filter, group: next })
                  }
                  options={[
                    { value: "all", label: "All", count: library.length },
                    {
                      value: "any",
                      label: "Any group",
                      count: library.filter((item) => item.groupId).length,
                    },
                    ...groupList.map((one) => ({
                      value: one.id,
                      label: one.name,
                      count: one.count,
                    })),
                  ]}
                />
              </div>
            )}
            {tagList.length > 0 && !fixedPage && (
              <div className="max-w-full lg:w-56">
                <Select
                  prefix="Tag"
                  active={!!filter.tag && filter.tag !== "all"}
                  leadingIcon={<FilterIcon />}
                  aria-label="Tag"
                  value={filter.tag ?? "all"}
                  onValueChange={(next) => setFilter({ ...filter, tag: next })}
                  options={[
                    { value: "all", label: "All", count: library.length },
                    ...tagList,
                  ]}
                />
              </div>
            )}
            {!fixedPage && (
              <ClearFiltersButton count={count} onClear={clearAll} />
            )}
            {!fixedPage && (
              <FilterChips
                // The group filter is the page itself here, so it is no chip to drop.
                filters={
                  groupsPage
                    ? active.filter((one) => one.key !== "group")
                    : categoryPage
                      ? active.filter((one) => one.key !== "type")
                      : active
                }
                visible={
                  groupsPage ? tilesAtStage(filter.status).length : shown.length
                }
                onRemove={clear}
                focusFallback={focusToolbar}
              />
            )}
          </div>
        )}
      </div>

      {/* One group chosen: its banner, with the way to its own page. */}
      {groups[filter.group] && (
        <GroupBanner
          name={groups[filter.group]}
          items={library.filter((item) => inGroup(item, filter.group))}
          onOpen={() => showView({ name: "group", id: filter.group })}
        />
      )}

      {groupsPage && tiles.length ? (
        // Groups chosen from Categories: one tile for each group, not the
        // titles inside it. Each opens the group's own page.
        <div ref={setListTop} className="flex scroll-mt-4 flex-col gap-6">
          {layout === "list" ? (
            <GroupList groups={pagedTiles.items} />
          ) : (
            <GroupGrid groups={pagedTiles.items} />
          )}
          {tiles.length > PAGE_SIZES[0] && (
            <Pagination
              noun="groups"
              page={pagedTiles.page}
              pages={pagedTiles.pages}
              from={pagedTiles.from}
              to={pagedTiles.to}
              total={tiles.length}
              size={pageSize}
              onPage={(page) => {
                setPageAt({ key: pageKey, page });
                listTop.current?.scrollIntoView({ block: "start" });
              }}
              onSize={setPageSize}
            />
          )}
        </div>
      ) : !groupsPage && shown.length ? (
        <div ref={setListTop} className="flex scroll-mt-4 flex-col gap-6">
          {layout === "list" ? (
            // Rows with real columns (title, type, year, group, status).
            <LibraryList
              items={paged.items}
              groups={groups}
              onOpen={(item) => showView({ name: "media", id: item.id })}
            />
          ) : (
            <TitleGrid
              titles={paged.items.map((item) => ({
                item,
                meta: [typeLabel(item.type), item.year]
                  .filter(Boolean)
                  .join(" · "),
                group: item.groupId ? groups[item.groupId] : undefined,
              }))}
            />
          )}
          {shown.length > PAGE_SIZES[0] && (
            <Pagination
              page={paged.page}
              pages={paged.pages}
              from={paged.from}
              to={paged.to}
              total={shown.length}
              size={pageSize}
              onPage={(page) => {
                setPageAt({ key: pageKey, page });
                listTop.current?.scrollIntoView({ block: "start" });
              }}
              onSize={setPageSize}
            />
          )}
        </div>
      ) : fixedPage ? (
        // Only the stage can be changed here, so that is all there is to undo.
        <FilteredEmpty
          title="Nothing at this stage"
          hint="Try another status to see more."
          action="Show all"
          onClear={() => setFilter({ ...filter, status: "all" })}
        />
      ) : (
        <FilteredEmpty onClear={clearAll} />
      )}
    </div>
  );
}
