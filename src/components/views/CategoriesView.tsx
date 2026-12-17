"use client";

import { CategoriesTour } from "@/components/tour/CategoriesTour";
import { CategoryCard } from "@/components/library/category-card";
import { Button } from "@/components/ui/Button";
import { FolderIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { SMALL_TOGGLE } from "./smallControls";
import { LayoutToggle } from "./LayoutToggle";
import { useLayoutChoice } from "./useLibraryLayout";
import { categoriesIn, groupedSummary, groupsIn } from "@/lib/libraryFilter";
import { viewToHash } from "@/lib/viewUrl";

/** Your titles by type, with how many are done, ongoing and not started. */
export function CategoriesView() {
  const { library, groups } = useLibrary();
  const { showView } = useView();
  const [layout] = useLayoutChoice("categories");
  const categories = categoriesIn(library);
  // The titles you have put in groups, as one more card after the types.
  const grouped = groupedSummary(library);

  if (!categories.length) {
    return (
      <EmptyState
        title="No categories yet"
        description="Add what you are watching or reading and its type will be listed here."
        action={
          <Button onClick={() => showView({ name: "search" })}>
            Add a title
          </Button>
        }
      />
    );
  }

  return (
    // Below 1024px, the same room at the bottom as a group's page.
    <div className="flex w-full flex-col gap-6 max-lg:gap-3 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
      <CategoriesTour />
      <div className="flex items-end justify-between gap-3">
        <header className="flex flex-col gap-1 max-lg:sr-only">
          <h1 className="text-[22px] leading-tight font-bold tracking-tight min-[720px]:text-[26px]">
            Categories
          </h1>
          <p className="text-[0.9375rem] text-secondary">
            <span className="font-semibold text-primary">
              {categories.length} {categories.length === 1 ? "type" : "types"}
            </span>{" "}
            · {library.length} {library.length === 1 ? "title" : "titles"} in
            your library
          </p>
        </header>
        {/* The same size as the switch on All Library and the other pages. */}
        <div
          data-tour="cat-layout"
          className={cn(
            "ml-auto shrink-0 min-[1025px]:[&_button]:size-8",
            SMALL_TOGGLE,
          )}
        >
          <LayoutToggle name="categories" />
        </div>
      </div>
      {/* As many equal columns as fit the room the list has, not the screen:
          with the sidebar open the same screen holds fewer. */}
      <div className="@container">
        <ul
          data-tour="cat-cards"
          className={
            layout === "list"
              ? "flex flex-col gap-2.5"
              : "grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 @min-[720px]:grid-cols-[repeat(3,minmax(0,1fr))] @min-[720px]:gap-3.5 @min-[970px]:grid-cols-[repeat(4,minmax(0,1fr))] @min-[970px]:gap-4"
          }
        >
          {grouped && (
            <li data-tour="cat-groups" className="min-w-0">
              <CategoryCard
                icon={<FolderIcon />}
                layout={layout}
                groupCount={groupsIn(library, groups).length}
                category={{ type: "series", label: "Groups", ...grouped }}
                href={viewToHash({ name: "library", group: "any" })}
                onOpen={() => showView({ name: "library", group: "any" })}
              />
            </li>
          )}
          {categories.map((category) => {
            const view = { name: "library", type: category.type } as const;
            return (
              <li key={category.type} className="min-w-0">
                <CategoryCard
                  category={category}
                  layout={layout}
                  href={viewToHash(view)}
                  onOpen={() => showView(view)}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
