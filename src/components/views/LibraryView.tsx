"use client";

import {
  NewGroupButton,
  NewGroupDialog,
  NewGroupTile,
} from "@/components/group/NewGroup";
import { cn } from "@/lib/cn";
import { groupsOf, inGroup } from "@/lib/membership";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { LibraryTour } from "@/components/tour/LibraryTour";
import { ClearFiltersButton } from "@/components/library/clear-filters-button";
import { LibraryList } from "@/components/library/library-list";
import { FilteredEmpty } from "@/components/library/filtered-empty";
import { FilterChips } from "@/components/library/filter-chips";
import { useActiveFilters } from "@/components/library/use-active-filters";
import { useGridColumns, wholeRows } from "@/components/library/useGridColumns";
import { LayoutToggle } from "./LayoutToggle";
import { StatusSwitch } from "./StatusSwitch";
import { SMALL_SELECT, SMALL_TOGGLE } from "./smallControls";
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
import { inGroupOrder } from "@/lib/group";
import {
  filterLibrary,
  groupsIn,
  groupMatchesStatus,
  matchesStatus,
  NO_FILTER,
  tagsIn,
  typesIn,
  yearsIn,
  hasTag,
  withoutFilter,
  type LibraryFilter,
  type SortOrder,
  type StatusFilter,
} from "@/lib/libraryFilter";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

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
  const { library, groups, orders } = useLibrary();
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
  // The Movies page leaves out where each film is watched.
  const moviePage = type === "movie";
  const fixedPage = groupsPage || categoryPage;
  // What the counts are of: the category's titles, not the whole library.
  const scope = categoryPage
    ? library.filter((item) => item.type === type)
    : library;
  // The New group dialog, opened from the tile. It is kept here: changing the
  // list / grid choice rebuilds the tile, and the dialog must stay open.
  const [creating, setCreating] = useState(false);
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
  // Each dropdown counts what the other filters leave, so its numbers match
  // what you would see.
  const ofType = withoutFilter(library, filter, "type");
  const ofYear = withoutFilter(library, filter, "year");
  const ofGroup = withoutFilter(library, filter, "group");
  const ofTag = withoutFilter(library, filter, "tag");
  // The groups that have a title in what is shown, in the order they first appear.
  const groupTiles = groupList.length
    ? [...new Set(shown.flatMap((item) => groupsOf(item)))].flatMap((id) =>
        groups[id]
          ? [
              {
                id,
                name: groups[id],
                // In the group's own order, so its first title is the front cover.
                items: inGroupOrder(
                  library.filter((item) => inGroup(item, id)),
                  orders[id]?.order,
                ),
              },
            ]
          : [],
      )
    : [];
  const tilesAtStage = (status: StatusFilter) =>
    groupTiles.filter((tile) => groupMatchesStatus(tile.items, status));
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
  const columns = useGridColumns(gridEl, groupsPage);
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
  // The tile for starting a group comes first on the first page of All and
  // Ongoing, besides the page's own groups: it isn't counted in any number.
  const newGroupTile =
    pagedTiles.page === 1 &&
    (filter.status === "all" || filter.status === "ongoing") ? (
      <NewGroupTile row={layout === "list"} onOpen={() => setCreating(true)} />
    ) : undefined;
  const toolbar = useRef<HTMLDivElement>(null);
  // On a desktop the filters and Sort are 176px wide (224px on a wide screen).
  // When they and the switch no longer fit one line, each hides its value and
  // keeps only its name, so nothing drops to the next line.
  const [compact, setCompact] = useState(false);
  // "Clear filters" leaves the filter row for the row of chips when it would
  // touch Sort: always on a narrow screen, where it follows Sort and the
  // switch, and on a desktop when the row has no room left for it.
  const [clearInChips, setClearInChips] = useState(false);
  const clearWidth = useRef(150);
  const filtering = count > 0;
  // The Groups page always shows only the name: its value ran out of room.
  const fieldWidth =
    compact || groupsPage
      ? "lg:w-auto min-[1400px]:w-auto [&_[role=combobox]>span:first-child>span:last-child]:sr-only"
      : "lg:w-44 min-[1400px]:w-56";
  // On All Library, from 1024px down the filters and Sort show only their names.
  const nameOnlyBelow =
    "max-[1024.98px]:w-auto! max-[1024.98px]:self-start max-[1024.98px]:[&_[role=combobox]>span:first-child>span:last-child]:sr-only";
  useLayoutEffect(() => {
    const bar = toolbar.current;
    if (!bar) return;
    const measure = () => {
      if (window.innerWidth < 1025) return setCompact(false);
      const fields = bar.querySelectorAll("[data-filter]").length + 1;
      const width = window.innerWidth >= 1400 ? 224 : 176;
      const switchWidth =
        bar.querySelector("[data-switch]")?.getBoundingClientRect().width ??
        100;
      // Without filters the tabs share the line with Sort and the switch.
      const tabs = fixedPage
        ? (bar.querySelector("[role=tablist]")?.getBoundingClientRect().width ??
          0)
        : 0;
      const isCompact =
        bar.clientWidth <
        fields * (width + 12) +
          switchWidth +
          tabs +
          // "Clear filters" shares the line while a filter is on.
          (filtering ? 140 : 0) +
          16;
      setCompact(isCompact);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(bar);
    return () => watch.disconnect();
  }, [fixedPage, filtering, tagList.length, groupList.length]);
  // Once the fields show only their names, see whether "Clear filters" still
  // fits between them and Sort. Kept apart from the effect above: it reads the
  // widths that one sets, and the two must not trigger each other.
  useLayoutEffect(() => {
    const bar = toolbar.current;
    if (!bar || fixedPage) return;
    const measure = () => {
      const button = bar.querySelector<HTMLElement>("[data-clear-button]");
      if (button && !button.closest("[data-chips]"))
        clearWidth.current = button.offsetWidth;
      if (window.innerWidth < 1025) return setClearInChips(true);
      const switchWidth =
        bar.querySelector("[data-switch]")?.getBoundingClientRect().width ??
        100;
      const used = [...bar.querySelectorAll<HTMLElement>("[data-filter]")]
        .concat(bar.querySelector<HTMLElement>("[data-tour=lib-sort]") ?? [])
        .reduce((sum, field) => sum + field.offsetWidth + 12, switchWidth);
      setClearInChips(
        compact && bar.clientWidth < used + clearWidth.current + 12 + 16,
      );
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(bar);
    return () => watch.disconnect();
  }, [fixedPage, compact, filtering, tagList.length, groupList.length]);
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
      if (!event.shiftKey || event.key?.toLowerCase() !== "x") return;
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

  const atAnyStage = filterLibrary(scope, { ...filter, status: "all" });
  const statusCounts: Record<StatusFilter, number> = groupsPage
    ? {
        all: groupTiles.length,
        ongoing: tilesAtStage("ongoing").length,
        done: tilesAtStage("done").length,
        new: tilesAtStage("new").length,
        skipped: tilesAtStage("skipped").length,
      }
    : {
        // What the other filters leave, split by stage.
        all: atAnyStage.length,
        ongoing: atAnyStage.filter((item) => matchesStatus(item, "ongoing"))
          .length,
        done: atAnyStage.filter((item) => matchesStatus(item, "done")).length,
        new: atAnyStage.filter((item) => matchesStatus(item, "new")).length,
        skipped: atAnyStage.filter((item) => matchesStatus(item, "skipped"))
          .length,
      };

  return (
    // One column, one left edge: the header, the controls, the chips and the
    // titles all start at the same place.
    // Below 1024px, the same room at the bottom as a group's page.
    <div
      className={cn(
        "flex w-full flex-col gap-5 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]",
        // The Groups and single-type pages keep their tiles close to the switch.
        fixedPage && "max-lg:gap-3",
      )}
    >
      <LibraryTour />
      {creating && <NewGroupDialog onClose={() => setCreating(false)} />}
      <header
        className={cn(
          "flex flex-col gap-1.5",
          // Nothing shows here then, so it takes no room either.
          (!group || groupsPage) && "max-lg:sr-only",
        )}
      >
        <h1
          className={cn(
            "text-[22px] leading-tight font-bold tracking-tight min-[720px]:text-[26px]",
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
        className={cn(
          "mb-2 flex flex-wrap items-center gap-x-3 gap-y-4 max-lg:gap-x-1 max-lg:gap-y-3",
          fixedPage && "max-lg:mb-0",
          // A narrow desktop: closer together, so four filters, Sort and the
          // switch still share one line.
          !fixedPage && "lg:max-[1100px]:gap-x-1",
        )}
      >
        {/* The same arrangement as the Monthly page: tabs on the left, sort
            and the list / grid switch on the right. */}
        <div className="contents">
          <div
            className={cn(
              "mt-1 max-lg:contents lg:order-1",
              // With no filters the tabs give way to Sort and the switch, and
              // scroll, so the switch never drops to a line of its own.
              fixedPage
                ? "lg:min-w-0 lg:flex-1 lg:overflow-x-auto"
                : "lg:min-w-0 lg:basis-full",
            )}
          >
            <div
              data-tour="lib-status"
              // The tabs have a line of their own below 1024px on All Library,
              // where the filters follow. On a category or the Groups page they
              // share the line with Sort and the switch.
              className={cn(
                // Never wider than the page: the tabs narrow to fit instead.
                "max-w-full min-w-0",
                !fixedPage && "max-lg:basis-full",
                // A category or the Groups page on a small phone: Sort and the
                // switch drop below the tabs, at the right.
                fixedPage && "max-lg:flex-1 max-[475px]:basis-full",
              )}
            >
              <StatusSwitch
                value={filter.status}
                onChange={(status) => setFilter({ ...filter, status })}
                counts={statusCounts}
              />
            </div>
          </div>
          <div
            className={cn(
              "contents",
              // Sort and the switch stay together: if they don't fit beside the
              // filters, they move down as one, at the right end.
              !fixedPage &&
                "max-lg:order-1 max-lg:ml-auto max-lg:flex max-lg:items-start max-lg:gap-1 max-[561px]:shrink-0 lg:order-3 lg:ml-auto lg:flex lg:gap-3 lg:max-[1100px]:gap-1",
            )}
          >
            <div
              data-tour="lib-sort"
              className={cn(
                // Always at the right end of its line, whatever the filters take.
                "max-lg:order-1 lg:order-3 lg:shrink-0",
                // Below 1024px on the Groups page, Sort and the switch sit
                // together at the right end of their line.
                "max-lg:ml-auto",
                !groupsPage && "lg:ml-auto",
                fieldWidth,
                !fixedPage && nameOnlyBelow,
                SMALL_SELECT,
              )}
            >
              <Select
                prefix="Sort"
                marquee={false}
                leadingIcon={<SortIcon />}
                aria-label="Sort by"
                value={filter.sort}
                onValueChange={(next) =>
                  setFilter({ ...filter, sort: next as SortOrder })
                }
                options={SORTS}
              />
            </div>
            <div
              data-switch
              data-tour="lib-layout"
              className={cn(
                "max-lg:order-1 lg:order-3 lg:shrink-0",
                // The same 40px as the filters, and as Sort.
                "lg:[&_button]:size-8",
                SMALL_TOGGLE,
              )}
            >
              <LayoutToggle />
            </div>
          </div>
        </div>
        {/* What to show: the filters, in a row of their own. Pages fixed to a category or the groups
            have neither. */}
        {!fixedPage && (
          <div
            className={cn(
              "contents max-lg:[&>:not(.max-w-full)]:order-2",
              SMALL_SELECT,
            )}
          >
            {/* On a phone the fields stay on the line with Sort and the switch,
                and scroll sideways when they don't all fit. */}
            <div className="contents max-w-full max-[561px]:order-0 max-[561px]:-my-1 max-[561px]:mr-2 max-[561px]:-ml-0.5 max-[561px]:flex max-[561px]:min-w-0 max-[561px]:flex-1 max-[561px]:gap-1 max-[561px]:overflow-x-auto max-[561px]:px-0.5 max-[561px]:py-1 max-[561px]:[scrollbar-width:none] max-[561px]:[&::-webkit-scrollbar]:hidden max-[561px]:[&>[data-filter]]:shrink-0">
              {!fixedPage && (
                <div
                  data-filter
                  data-tour="lib-filters"
                  className={cn(
                    "max-w-full lg:order-2",
                    fieldWidth,
                    !fixedPage && nameOnlyBelow,
                  )}
                >
                  <Select
                    prefix="Type"
                    marquee={false}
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
                      { value: "all", label: "All", count: ofType.length },
                      ...typesIn(library).map((type) => ({
                        ...type,
                        count: ofType.filter((item) => item.type === type.value)
                          .length,
                      })),
                    ]}
                  />
                </div>
              )}
              {!fixedPage && (
                <div
                  data-filter
                  className={cn(
                    "max-w-full lg:order-2",
                    fieldWidth,
                    !fixedPage && nameOnlyBelow,
                  )}
                >
                  <Select
                    prefix="Year"
                    marquee={false}
                    active={filter.year !== "all"}
                    leadingIcon={<CalendarIcon />}
                    aria-label="Year"
                    value={filter.year}
                    onValueChange={(next) => setFilter({ ...filter, year: next })}
                    options={[
                      { value: "all", label: "All", count: ofYear.length },
                      ...yearsIn(library).map((year) => ({
                        value: year,
                        label: year,
                        count: ofYear.filter((item) => String(item.year) === year)
                          .length,
                      })),
                    ]}
                  />
                </div>
              )}
              {/* In the Groups view the tiles are the list of groups, so no menu. */}
              {groupList.length > 0 && !fixedPage && (
                <div
                  data-filter
                  className={cn(
                    "max-w-full lg:order-2",
                    fieldWidth,
                    !fixedPage && nameOnlyBelow,
                  )}
                >
                  <Select
                    prefix="Group"
                    marquee={false}
                    active={filter.group !== "all"}
                    leadingIcon={<FolderIcon />}
                    aria-label="Group"
                    value={filter.group}
                    onValueChange={(next) =>
                      setFilter({ ...filter, group: next })
                    }
                    options={[
                      { value: "all", label: "All", count: ofGroup.length },
                      {
                        value: "any",
                        label: "Any group",
                        count: ofGroup.filter((item) => item.groupId).length,
                      },
                      ...groupList.map((one) => ({
                        value: one.id,
                        label: one.name,
                        count: ofGroup.filter((item) => inGroup(item, one.id))
                          .length,
                      })),
                    ]}
                  />
                </div>
              )}
              {tagList.length > 0 && !fixedPage && (
                <div
                  data-filter
                  className={cn(
                    "max-w-full lg:order-2",
                    fieldWidth,
                    !fixedPage && nameOnlyBelow,
                  )}
                >
                  <Select
                    prefix="Tag"
                    marquee={false}
                    active={!!filter.tag && filter.tag !== "all"}
                    leadingIcon={<FilterIcon />}
                    aria-label="Tag"
                    value={filter.tag ?? "all"}
                    onValueChange={(next) => setFilter({ ...filter, tag: next })}
                    options={[
                      { value: "all", label: "All", count: ofTag.length },
                      ...tagList.map((tag) => ({
                        ...tag,
                        count: ofTag.filter((item) => hasTag(item, tag.value))
                          .length,
                      })),
                    ]}
                  />
                </div>
              )}
            </div>
            {!fixedPage && !clearInChips && (
              <ClearFiltersButton
                count={count}
                onClear={clearAll}
                className="lg:order-2"
              />
            )}
            {!fixedPage && (
              <FilterChips
                className="basis-full lg:order-4"
                lead={
                  clearInChips && (
                    <ClearFiltersButton
                      count={count}
                      onClear={clearAll}
                      inChips
                    />
                  )
                }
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
          items={inGroupOrder(
            library.filter((item) => inGroup(item, filter.group)),
            orders[filter.group]?.order,
          )}
          onOpen={() => showView({ name: "group", id: filter.group })}
        />
      )}

      {groupsPage && tiles.length ? (
        // Groups chosen from Categories: one tile for each group, not the
        // titles inside it. Each opens the group's own page.
        <div ref={setListTop} className="flex scroll-mt-4 flex-col gap-6">
          {layout === "list" ? (
            <GroupList groups={pagedTiles.items} leading={newGroupTile} />
          ) : (
            <GroupGrid groups={pagedTiles.items} leading={newGroupTile} />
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
              hideType={categoryPage}
              // All Library's rows leave the logos out; the other types' keep them.
              hideSource={!categoryPage || moviePage}
              onOpen={(item) => showView({ name: "media", id: item.id })}
            />
          ) : (
            <TitleGrid
              hideSource={!categoryPage || moviePage}
              titles={paged.items.map((item) => ({
                item,
                // On a category's page every title is that type: the group says more.
                meta: [
                  categoryPage ? undefined : typeLabel(item.type),
                  item.year,
                ]
                  .filter(Boolean)
                  .join(" · "),
                group: groupsOf(item)
                  .map((id) => groups[id])
                  .filter(Boolean),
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
      ) : groupsPage && groupTiles.length === 0 ? (
        <EmptyState
          title="No groups yet"
          description="Keep related titles together, like a series or a top ten."
          action={<NewGroupButton variant="primary" />}
        />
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
