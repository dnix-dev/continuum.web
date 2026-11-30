import {
  MarkNextButton,
  ProgressSummaries,
} from "@/components/media/ContinueFrom";
import { Poster } from "@/components/media/Poster";
import { ChevronIcon } from "@/components/ui/icons";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A dashboard card: only the poster on the left; name, progress and button on
 * the right. The poster stretches to their height, trimming its sides if it
 * must. Sizes follow the card's own width, so its parent must be a
 * `@container`; when wide, the two summaries sit side by side. The whole card
 * opens the title, except the button.
 */
export function ContinueItem({
  item,
  posterId,
  title,
  detail,
  onOpen,
  onMarkNext,
}: {
  item: MediaItem;
  posterId: string;
  title: string;
  detail: string;
  onOpen: () => void;
  onMarkNext: (entry: Entry) => void;
}) {
  return (
    <div className="relative isolate grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg bg-surface p-3 shadow-sm transition-shadow duration-(--dur-fast) ease-(--ease) hover:shadow-md @[26rem]:gap-x-4 @[26rem]:p-4">
      <div className="row-span-2 flex">
        <Poster
          id={posterId}
          title={title}
          src={item.posterUrl}
          className="aspect-auto h-auto min-h-36 w-28 self-stretch rounded-md @[21rem]:w-32 @[26rem]:min-h-51 @[26rem]:w-34 @xl:min-h-42 @xl:w-28"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        {/* Its `after` layer covers the card, so a tap anywhere opens it. */}
        <button
          type="button"
          onClick={onOpen}
          className="flex min-h-11 w-full items-center gap-2 rounded-md text-left after:absolute after:inset-0 after:rounded-lg"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{title}</span>
            <span className="block truncate text-caption text-secondary">
              {detail}
            </span>
          </span>
          <span className="hidden lg:contents">
            <ChevronIcon />
          </span>
        </button>
        <ProgressSummaries
          item={item}
          truncate
          className="gap-2 @xl:flex-row @xl:gap-4"
        />
      </div>
      <MarkNextButton
        item={item}
        onMarkNext={onMarkNext}
        // Above that layer, so marking doesn't open the title. The card's
        // `isolate` keeps this from rising above the menu or other panels.
        className="relative z-10 col-start-2 self-end px-2 whitespace-nowrap @[26rem]:justify-self-start @[26rem]:px-4"
      />
    </div>
  );
}
