"use client";

import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { StatusPill } from "@/components/ui/StatusPill";
import { progressWords, titleLastInfo } from "@/lib/entries";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { Poster } from "./Poster";
import { PosterButton } from "./PosterButton";
import { PosterViewer } from "./PosterViewer";
import { TitleDetails } from "./TitleDetails";

/**
 * The top of a title's page, as one card: the poster, then the name, where it
 * stands and how far along, and what its source says. On a phone the poster
 * sits beside the name and the rest runs the full width under them.
 */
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
  const total = item.entries.length;
  const watched = item.entries.filter((entry) => entry.watched).length;
  const words = progressWords(item.type);
  const note = titleLastInfo(item);
  const [enlarged, setEnlarged] = useState(false);

  return (
    <header className="relative grid grid-cols-[110px_minmax(0,1fr)] gap-x-3.5 gap-y-3.5 rounded-[20px] border border-border bg-surface p-3.5 shadow-sm min-[720px]:grid-cols-[220px_minmax(0,1fr)] min-[720px]:gap-x-6 min-[720px]:gap-y-0 min-[720px]:p-5">
      <div className="relative row-span-1 self-start min-[720px]:row-span-2">
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          className="aspect-2/3 w-full rounded-[14px] text-large-title shadow-[0_8px_24px_rgb(28_24_48/0.18)] min-[720px]:rounded-[16px]"
        />
        {onAddPoster && (
          // The whole poster is the button: it shows the poster larger, and the
          // pencil on it opens the choices.
          <PosterButton
            key={item.id}
            hasPoster={Boolean(item.posterUrl)}
            onOpen={onAddPoster}
            onEnlarge={() => setEnlarged(true)}
            className="[&>button:first-child]:rounded-[14px] min-[720px]:[&>button:first-child]:rounded-[16px]"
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

      <div className="flex min-w-0 flex-col pr-12 min-[720px]:pr-14">
        <h1 className="line-clamp-2 text-[22px] leading-7 font-bold tracking-[-0.02em] break-words min-[720px]:text-[30px] min-[720px]:leading-9">
          {item.title}
        </h1>
        <p className="mt-0.5 text-[14.5px] text-secondary">
          {typeLabel(item.type)}
          {item.year && ` · ${item.year}`}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusPill status={statusOf(item.entries)} size="md" />
          {total > 0 && (
            <div className="flex items-center gap-2.5">
              <div
                role="progressbar"
                aria-label={`${watched} of ${total} ${words.done}`}
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={watched}
                className="h-1.5 w-[90px] overflow-hidden rounded-[3px] bg-border min-[720px]:w-[140px]"
              >
                <div
                  className="h-full rounded-[3px] bg-accent"
                  style={{ width: `${(watched / total) * 100}%` }}
                />
              </div>
              <span className="text-[13px] font-semibold whitespace-nowrap text-secondary">
                {watched} of {total} {words.done}
              </span>
            </div>
          )}
          {item.tag && <Badge>{item.tag}</Badge>}
          {item.custom && <Badge>Added by you</Badge>}
        </div>
        {/* Small print, left out beside a phone's poster to leave it room. */}
        {(note || item.addedAt) && (
          <div className="mt-2.5 flex flex-col text-[12.5px] leading-[1.6] text-secondary max-[719px]:hidden">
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
      </div>

      {item.sourceId && (
        <div className="col-span-2 min-w-0 min-[720px]:col-span-1 min-[720px]:col-start-2">
          <TitleDetails
            key={item.id}
            itemId={item.id}
            sourceId={item.sourceId}
          />
        </div>
      )}
      {/* The page's own menu, top right of the card. */}
      <div className="absolute top-3.5 right-3.5 min-[720px]:top-5 min-[720px]:right-5">
        {menu}
      </div>
    </header>
  );
}
