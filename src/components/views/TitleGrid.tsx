"use client";

import { LibraryItem } from "@/components/layout/LibraryItem";
import { useView } from "@/context/ViewProvider";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { LibraryPosterCard } from "./LibraryPosterCard";
import { useLibraryLayout } from "./useLibraryLayout";

/** Titles as a grid of posters or a list of rows, as chosen with the toggle. */
export function TitleGrid({
  titles,
}: {
  /** `gridDetail`: a shorter line for the poster grid; `detail` is for the list. */
  titles: { item: MediaItem; detail: string; gridDetail?: string }[];
}) {
  const [layout] = useLibraryLayout();
  const { showView } = useView();

  return (
    <ul
      className={
        layout === "grid"
          ? "grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-3"
          : "flex flex-col gap-1"
      }
    >
      {titles.map(({ item, detail, gridDetail }) => {
        const props = {
          posterId: item.id,
          posterUrl: item.posterUrl,
          title: item.title,
          detail,
          status: statusOf(item.entries),
          onSelect: () => showView({ name: "media", id: item.id }),
        };
        return (
          <li key={item.id}>
            {layout === "grid" ? (
              <LibraryPosterCard
                {...props}
                detail={gridDetail ?? detail}
                tooltip={detail}
              />
            ) : (
              <LibraryItem
                {...props}
                active={false}
                collapsed={false}
                round={false}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
