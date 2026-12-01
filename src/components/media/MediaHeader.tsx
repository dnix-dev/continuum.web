"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { StatusMark } from "@/components/ui/StatusMark";
import { cn } from "@/lib/cn";
import {
  progressWords,
  titleFinishedInfo,
  titleStoppedInfo,
} from "@/lib/entries";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { Poster } from "./Poster";
import { PosterButton } from "./PosterButton";
import { TitleDetails } from "./TitleDetails";
import { TitleInfoButton } from "./TitleInfoButton";
import { useWideScreen } from "./useWideScreen";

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
  // Partway through something says more than when the last mark was made.
  const note = titleStoppedInfo(item) ?? titleFinishedInfo(item);

  // Things you watch get a large poster from 1024px.
  const large = ["movie", "collection", "series", "anime"].includes(item.type);
  // Beside that poster the details are written out, so none are asked for twice.
  const wide = useWideScreen();

  return (
    <header className="flex items-start gap-3 sm:gap-4">
      <div
        className={cn("relative flex self-stretch", large && "lg:self-start")}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          // As tall as the text beside it, trimming its sides if it must.
          className={cn(
            "aspect-auto h-auto min-h-36 w-24 self-stretch rounded-md",
            large && "lg:aspect-2/3 lg:w-60",
          )}
        />
        {onAddPoster && (
          // The whole poster is the button.
          <PosterButton
            key={item.id}
            hasPoster={Boolean(item.posterUrl)}
            onOpen={onAddPoster}
          />
        )}
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col items-start justify-center self-stretch",
          large && "lg:justify-start",
        )}
      >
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
        {note && <p className="mt-3 text-caption text-secondary">{note}</p>}
        {item.sourceId &&
          (large && wide ? (
            <TitleDetails
              key={item.id}
              itemId={item.id}
              sourceId={item.sourceId}
            />
          ) : (
            <TitleInfoButton
              itemId={item.id}
              title={item.title}
              sourceId={item.sourceId}
            />
          ))}
      </div>
      {menu}
    </header>
  );
}
