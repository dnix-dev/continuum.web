import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { PencilIcon } from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import { progressWords } from "@/lib/entries";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { Poster } from "./Poster";
import { TitleInfoButton } from "./TitleInfoButton";

export function MediaHeader({
  item,
  menu,
  onAddPoster,
}: {
  item: MediaItem;
  menu?: ReactNode;
  /** Opens the poster choices, from the poster itself. */
  onAddPoster?: () => void;
}) {
  const watched = item.entries.filter((entry) => entry.watched).length;

  return (
    <header className="flex items-start gap-3 sm:gap-4">
      <div className="relative flex self-stretch">
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          // As tall as the text beside it, trimming its sides if it must.
          className="aspect-auto h-auto min-h-36 w-24 self-stretch rounded-md"
        />
        {onAddPoster && (
          // The whole poster is the button.
          <button
            type="button"
            onClick={onAddPoster}
            aria-label={item.posterUrl ? "Change poster" : "Add poster"}
            className="absolute inset-0 flex items-end justify-center rounded-md p-1.5"
          >
            {item.posterUrl ? (
              <span className="ml-auto rounded-sm bg-raised p-1 text-primary shadow-sm">
                <PencilIcon />
              </span>
            ) : (
              <span className="rounded-sm bg-raised px-2 py-1 text-caption font-medium text-primary shadow-sm">
                Add poster
              </span>
            )}
          </button>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start justify-center self-stretch">
        {/* Smaller on phones, where it shares the line with the poster. */}
        <h1 className="text-title font-semibold text-balance break-words sm:text-large-title">
          {item.title}
        </h1>
        <p className="text-secondary">
          {typeLabel(item.type)}
          {item.year && ` · ${item.year}`}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge className="gap-1.5 pl-1">
            <StatusMark status={statusOf(item.entries)} size="sm" />
            {watched} of {item.entries.length} {progressWords(item.type).done}
          </Badge>
          {item.tag && <Badge>{item.tag}</Badge>}
          {item.custom && <Badge>Added by you</Badge>}
        </div>
        {item.sourceId && (
          <TitleInfoButton
            itemId={item.id}
            title={item.title}
            sourceId={item.sourceId}
          />
        )}
      </div>
      {menu}
    </header>
  );
}
