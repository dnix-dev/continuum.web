"use client";

import { CategoryCard } from "@/components/library/category-card";
import { Button } from "@/components/ui/Button";
import { FolderIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { categoriesIn, groupedSummary, groupsIn } from "@/lib/libraryFilter";
import { viewToHash } from "@/lib/viewUrl";

/** Your titles by type, with how many are done, ongoing and not started. */
export function CategoriesView() {
  const { library, groups } = useLibrary();
  const { showView } = useView();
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
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-1 max-lg:sr-only">
        <h1 className="text-[1.875rem] leading-tight font-bold tracking-tight">
          Categories
        </h1>
        <p className="text-[0.9375rem] text-secondary">
          <span className="font-semibold text-primary">
            {categories.length} {categories.length === 1 ? "type" : "types"}
          </span>{" "}
          · {library.length} {library.length === 1 ? "title" : "titles"} in your
          library
        </p>
      </header>
      {/* As many equal columns as fit: three on a desktop, two, then one. */}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17.5rem),1fr))] gap-4 max-lg:gap-2.5">
        {categories.map((category) => {
          const view = { name: "library", type: category.type } as const;
          return (
            <li key={category.type}>
              <CategoryCard
                category={category}
                href={viewToHash(view)}
                onOpen={() => showView(view)}
              />
            </li>
          );
        })}
        {grouped && (
          <li>
            <CategoryCard
              icon={<FolderIcon />}
              groupCount={groupsIn(library, groups).length}
              category={{ type: "series", label: "Groups", ...grouped }}
              href={viewToHash({ name: "library", group: "any" })}
              onOpen={() => showView({ name: "library", group: "any" })}
            />
          </li>
        )}
      </ul>
    </div>
  );
}
