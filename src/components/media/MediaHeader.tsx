import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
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
}: {
  item: MediaItem;
  menu?: ReactNode;
}) {
  const watched = item.entries.filter((entry) => entry.watched).length;

  return (
    <header className="flex items-start gap-3 sm:gap-4">
      <Poster
        id={item.id}
        title={item.title}
        src={item.posterUrl}
        // As tall as the text beside it, trimming its sides if it must.
        className="aspect-auto h-auto min-h-36 w-24 self-stretch rounded-md"
      />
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
