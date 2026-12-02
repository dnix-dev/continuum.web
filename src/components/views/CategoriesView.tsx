"use client";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { categoriesIn } from "@/lib/libraryFilter";
import { cn } from "@/lib/cn";

/** Your titles by type, with how many are done, ongoing and not started. */
export function CategoriesView() {
  const { library } = useLibrary();
  const { showView } = useView();
  const categories = categoriesIn(library);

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
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-large-title font-semibold">Categories</h1>
        <p className="text-secondary">
          {categories.length} {categories.length === 1 ? "type" : "types"} in
          your library
        </p>
      </header>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3">
        {categories.map((category) => (
          <li key={category.type}>
            <button
              type="button"
              onClick={() => showView({ name: "library", type: category.type })}
              className={cn(
                "flex w-full flex-col gap-3 rounded-lg bg-surface p-4 text-left shadow-sm transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover",
              )}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-title font-semibold">
                  {category.label}
                </span>
                <span className="text-title font-semibold text-accent">
                  {category.total}
                </span>
              </span>
              <span className="text-caption text-secondary">
                {[
                  category.ongoing && `${category.ongoing} ongoing`,
                  category.done && `${category.done} done`,
                  category.notStarted && `${category.notStarted} not started`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <span
                aria-hidden="true"
                className="flex h-1.5 overflow-hidden rounded-full bg-hover"
              >
                <span
                  className="bg-accent"
                  style={{
                    width: `${(category.done / category.total) * 100}%`,
                  }}
                />
                <span
                  className="bg-accent-soft"
                  style={{
                    width: `${(category.ongoing / category.total) * 100}%`,
                  }}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
