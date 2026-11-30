import { Poster } from "@/components/media/Poster";
import type { TrendingTitle } from "@/lib/landingData";
import { typeLabel } from "@/lib/mediaTypes";
import { ShowcaseStatus } from "./ShowcaseStatus";

export function ShowcaseSlide({
  item,
  index,
}: {
  item: TrendingTitle;
  index: number;
}) {
  return (
    <div className="flex h-full items-center gap-4 rounded-lg bg-surface p-4 shadow-md lg:gap-6 lg:p-6">
      <Poster
        id={item.id}
        title={item.title}
        src={item.posterUrl}
        // As tall as the card, whatever its text needs.
        className="aspect-auto h-auto min-h-36 w-24 self-stretch rounded-md lg:min-h-72 lg:w-48"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <p className="line-clamp-3 text-title font-semibold text-balance">
            {item.title}
          </p>
          <p className="text-caption text-secondary">
            {typeLabel(item.type)}
            {item.year && ` · ${item.year}`}
          </p>
        </div>
        <ShowcaseStatus item={item} index={index} />
      </div>
    </div>
  );
}
