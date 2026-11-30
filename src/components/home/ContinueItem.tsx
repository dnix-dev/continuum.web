import {
  MarkNextButton,
  ProgressSummaries,
} from "@/components/media/ContinueFrom";
import { Poster } from "@/components/media/Poster";
import { ChevronIcon } from "@/components/ui/icons";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A dashboard card: poster on the left, name and progress on the right. It
 * follows its own width: narrow gives the button its own row, medium (two
 * columns) stacks everything beside a taller poster, wide puts the two
 * summaries side by side. Its parent must be a `@container`.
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
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg bg-surface p-3 shadow-sm @[26rem]:gap-x-4 @[26rem]:p-4">
      {/* A larger target for pointers; the name beside it does the same job. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onOpen}
        className="self-start @[26rem]:row-span-2"
      >
        <Poster
          id={posterId}
          title={title}
          src={item.posterUrl}
          className="flex w-24 rounded-md @[26rem]:w-34 @xl:w-28"
        />
      </button>
      <div className="flex min-w-0 flex-col gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="flex min-h-11 w-full items-center gap-2 rounded-md text-left transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{title}</span>
            <span className="block truncate text-caption text-secondary">
              {detail}
            </span>
          </span>
          <ChevronIcon />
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
        className="col-span-2 @[26rem]:col-span-1 @[26rem]:col-start-2 @[26rem]:self-end @[26rem]:justify-self-start"
      />
    </div>
  );
}
