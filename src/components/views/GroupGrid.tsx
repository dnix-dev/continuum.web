"use client";

import { Poster } from "@/components/media/Poster";
import { MediaCard, toCardStatus } from "@/components/ui/media-card";
import { useView } from "@/context/ViewProvider";
import { statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";

export interface GroupEntry {
  id: string;
  name: string;
  /** Every title in the group, so its card reflects the whole group. */
  items: MediaItem[];
}

/**
 * Up to three of a group's covers, each as tall as the cover and straight, the
 * later ones over the earlier. The card's edge cuts off what runs past it.
 */
function GroupCovers({ items }: { items: MediaItem[] }) {
  return (
    <span aria-hidden="true" className="absolute inset-0">
      {items.slice(0, 3).map((item, index) => (
        <span
          key={item.id}
          style={{ left: `${index * 24}%` }}
          className="absolute inset-y-0"
        >
          <Poster
            id={item.id}
            title={item.title}
            src={item.posterUrl}
            eager
            className="aspect-2/3 h-full w-auto rounded-[10px] border-2 border-surface shadow-md"
          />
        </span>
      ))}
    </span>
  );
}

/** One poster tile for each group, which opens the group's own page. */
export function GroupGrid({ groups }: { groups: GroupEntry[] }) {
  const { showView } = useView();

  return (
    <ul
      aria-label="Groups"
      className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] items-start gap-x-[18px] gap-y-[26px]"
    >
      {groups.map(({ id, name, items }) => {
        const view = { name: "group", id } as const;
        const done = items.filter(
          (item) => statusOf(item.entries) === "done",
        ).length;
        const lead = items.find((item) => item.posterUrl) ?? items[0];
        return (
          <li key={id} className="min-w-0">
            <MediaCard
              href={viewToHash(view)}
              onOpen={() => showView(view)}
              title={name}
              meta={`${items.length} ${items.length === 1 ? "title" : "titles"} · ${done} done`}
              coverUrl={lead.posterUrl}
              cover={
                items.length > 1 ? <GroupCovers items={items} /> : undefined
              }
              type={lead.type}
              status={toCardStatus(
                statusOf(items.flatMap((item) => item.entries)),
              )}
            />
          </li>
        );
      })}
    </ul>
  );
}
