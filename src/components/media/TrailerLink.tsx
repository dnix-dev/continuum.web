"use client";

import { useEffect, useState } from "react";
import { fetchTrailer } from "@/app/app/actions";
import { ExternalIcon, PlayIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

/**
 * The link to a title's trailer on YouTube, asked for once when its page opens.
 * Movies and shows from TMDB and anime can have one; `null` otherwise, or when
 * there is none to find.
 */
export function useTrailer(item: MediaItem) {
  // What was asked is kept with whose it is, so a new page starts clean.
  const [found, setFound] = useState<{ id: string; url: string | null }>();
  // Anime from any source can be found on Jikan by its name.
  const eligible =
    item.type === "anime" || /^tmdb:(movie|tv):/.test(item.sourceId ?? "");

  useEffect(() => {
    if (!eligible) return;
    let current = true;
    fetchTrailer(item.id)
      .then((url) => current && setFound({ id: item.id, url }))
      .catch(() => current && setFound({ id: item.id, url: null }));
    return () => {
      current = false;
    };
  }, [item.id, eligible]);

  return found?.id === item.id ? found.url : null;
}

/** The link as a row of the phone's options panel; the menu has it elsewhere. */
export function TrailerRow({
  url,
  title,
  className,
}: {
  url: string | null;
  title: string;
  className?: string;
}) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch the trailer for ${title}, opens in a new tab`}
      className={cn(
        "inline-flex h-10 w-full items-center gap-3.5 rounded-[12px] bg-hover px-3.5 text-sm font-semibold whitespace-nowrap text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4",
        className,
      )}
    >
      <PlayIcon />
      Watch trailer
      <span className="ml-auto text-muted">
        <ExternalIcon />
      </span>
    </a>
  );
}
