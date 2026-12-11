"use client";

import { useEffect, useState } from "react";
import { fetchTrailer } from "@/app/app/actions";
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
