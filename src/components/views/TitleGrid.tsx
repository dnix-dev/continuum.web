"use client";

import { MediaCard, toCardStatus } from "@/components/ui/media-card";
import { useView } from "@/context/ViewProvider";
import { statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";

export interface GridTitle {
  item: MediaItem;
  /** The one line under the title. */
  meta: string;
  group?: string | string[];
  /** Where it stands, for the pill and the bar, when the page knows it. */
  progress?: { label?: string; pct?: number };
}

/** Titles as a grid of poster tiles, as many columns as fit. */
export function TitleGrid({
  titles,
  hideSource = false,
}: {
  titles: GridTitle[];
  /** Leaves out the logo of where each is watched or read. */
  hideSource?: boolean;
}) {
  const { showView } = useView();

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] items-start gap-x-[18px] gap-y-[26px]">
      {titles.map(({ item, meta, group, progress }) => {
        const view = { name: "media", id: item.id } as const;
        return (
          <li key={item.id} className="min-w-0">
            <MediaCard
              href={viewToHash(view)}
              onOpen={() => showView(view)}
              title={item.title}
              marqueeTitle
              meta={meta}
              coverUrl={item.posterUrl}
              type={item.type}
              status={toCardStatus(statusOf(item.entries))}
              progressLabel={progress?.label}
              progressPct={progress?.pct}
              group={group}
              source={hideSource ? undefined : item.source}
            />
          </li>
        );
      })}
    </ul>
  );
}
