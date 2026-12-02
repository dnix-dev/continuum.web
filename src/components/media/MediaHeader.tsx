"use client";

import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { StatusMark } from "@/components/ui/StatusMark";
import { progressWords, titleLastInfo } from "@/lib/entries";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { Poster } from "./Poster";
import { PosterButton } from "./PosterButton";
import { PosterViewer } from "./PosterViewer";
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
  const note = titleLastInfo(item);
  const [enlarged, setEnlarged] = useState(false);

  // Beside that poster the details are written out, so none are asked for twice.
  const wide = useWideScreen();

  return (
    <header className="flex items-start gap-3 sm:gap-4">
      <div className="relative flex self-stretch lg:self-start">
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          // On phones as tall as the text beside it, trimming its sides if it
          // must; from 1024px a full-size poster.
          className="aspect-auto h-auto min-h-36 w-24 self-stretch rounded-md lg:aspect-2/3 lg:w-60 lg:text-large-title"
        />
        {onAddPoster && (
          // The whole poster is the button: it shows the poster larger, and the
          // pencil on it opens the choices.
          <PosterButton
            key={item.id}
            hasPoster={Boolean(item.posterUrl)}
            onOpen={onAddPoster}
            onEnlarge={() => setEnlarged(true)}
          />
        )}
        {enlarged && item.posterUrl && (
          <PosterViewer
            title={item.title}
            src={item.posterUrl}
            onClose={() => setEnlarged(false)}
            onChange={
              onAddPoster &&
              (() => {
                setEnlarged(false);
                onAddPoster();
              })
            }
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start justify-center self-stretch lg:justify-start">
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
        {/* Small print under the badges: one block, so the lines keep an even
            gap between them and from the badges above. */}
        {(note || item.addedAt) && (
          <div className="mt-3 flex flex-col gap-1.5 text-caption text-secondary">
            {note && <p>{note}</p>}
            {item.addedAt && (
              <p>
                Added on{" "}
                <time dateTime={new Date(item.addedAt).toISOString()}>
                  {new Date(item.addedAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
              </p>
            )}
          </div>
        )}
        {item.sourceId &&
          (wide ? (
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
