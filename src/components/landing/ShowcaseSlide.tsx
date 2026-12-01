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
    // On phones the status runs under the poster and title, so it has the whole
    // width; from 640px it sits beside the poster.
    <div className="grid h-full grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-x-4 gap-y-3 rounded-lg bg-surface p-4 shadow-sm sm:grid-rows-[auto_auto] lg:gap-x-6 lg:p-6">
      <Poster
        id={item.id}
        title={item.title}
        src={item.posterUrl}
        // Whole, never trimmed: its lettering is part of it.
        // From 1024px as tall as the screen leaves room for, without crowding
        // the words beside it on a narrow one.
        className="w-20 rounded-md sm:row-span-2 sm:w-28 lg:h-[clamp(8rem,min(calc(100svh-32rem),24vw),28rem)] lg:w-auto"
      />
      <div className="min-w-0 sm:self-end">
        <p className="line-clamp-3 text-body font-semibold text-balance lg:text-title">
          {item.title}
        </p>
        <p className="text-caption text-secondary">
          {typeLabel(item.type)}
          {item.year && ` · ${item.year}`}
        </p>
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-1 sm:self-start">
        <ShowcaseStatus item={item} index={index} />
      </div>
    </div>
  );
}
