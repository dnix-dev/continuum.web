import { Poster } from "@/components/media/Poster";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
import type { TrendingTitle } from "@/lib/landingData";
import { typeLabel } from "@/lib/mediaTypes";
import { showcaseStatus } from "@/lib/showcaseOrder";

/** What the card says about where you are: a label, and how far if known. */
function standing(item: TrendingTitle, index: number) {
  const status = showcaseStatus(item, index);
  const { done } = progressWords(item.type);
  const { place } = item;

  if (status === "watching" && place) {
    return {
      label: "Continue",
      percent: place.total
        ? Math.round(((place.total - place.unwatched) / place.total) * 100)
        : undefined,
    };
  }
  if (status === "done") {
    return {
      label: done.charAt(0).toUpperCase() + done.slice(1),
      percent: 100,
    };
  }
  return { label: "Saved", percent: undefined };
}

/**
 * One card of the floating stack: the cover fills it, a label sits at the top
 * right, and the title and progress are written over a darkened foot.
 */
export function ShowcaseSlide({
  item,
  index,
  front,
}: {
  item: TrendingTitle;
  index: number;
  /** Only the front card's words are shown; the others are a backdrop. */
  front: boolean;
}) {
  const { label, percent } = standing(item, index);

  return (
    <div className="[container-type:inline-size] relative isolate size-full overflow-hidden rounded-lg bg-surface text-(--on-poster) max-sm:rounded-[22px]">
      <Poster
        id={item.id}
        title={item.title}
        src={item.posterUrl}
        eager
        className="absolute inset-0 aspect-auto size-full rounded-none object-top"
      />
      <div
        className={cn(
          "transition-opacity duration-(--dur-deck) ease-(--ease)",
          !front && "opacity-0",
        )}
      >
        <span className="absolute top-[4cqw] right-[4cqw] rounded-full bg-(--poster-pill) px-[4cqw] py-[1.2cqw] text-[clamp(0.6875rem,4.5cqw,0.8125rem)] font-medium max-sm:top-3 max-sm:right-3 max-sm:flex max-sm:h-6 max-sm:items-center max-sm:px-2.5 max-sm:py-0 max-sm:text-[11.5px] max-sm:font-semibold max-sm:backdrop-blur-sm">
          {label}
        </span>
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-(image:--poster-scrim) p-[clamp(0.625rem,5cqw,1rem)] pt-[clamp(2.5rem,16cqw,4rem)]">
          <p className="line-clamp-2 text-[clamp(0.875rem,7cqw,1.25rem)] leading-tight font-semibold text-balance">
            {item.title}
          </p>
          <p className="text-[clamp(0.6875rem,4.5cqw,0.8125rem)] opacity-85">
            {typeLabel(item.type)}
            {item.year && ` · ${item.year}`}
          </p>
          {percent !== undefined && (
            <div className="mt-2 flex items-center gap-3">
              <div
                role="img"
                aria-label={`${percent}% ${progressWords(item.type).done}`}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-(--on-poster)/30"
              >
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span
                aria-hidden="true"
                className="text-[clamp(0.6875rem,4.5cqw,0.8125rem)] font-semibold"
              >
                {percent}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
