"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchEntryInfo, fetchEntryTrailer } from "@/app/app/actions";
import { savesSettled } from "@/context/saveQueue";
import type { TitleInfo } from "@/lib/titleInfo";
import { TitleInfoDialog } from "./TitleInfoDialog";

/** "More info" on one film in a list. Asked for each time it's opened. */
export function EntryInfoDialog({
  itemId,
  entryId,
  tmdbId,
  title,
  onClose,
}: {
  itemId: string;
  entryId: string;
  tmdbId: number;
  title: string;
  onClose: () => void;
}) {
  // `undefined` while loading, `null` if the source couldn't be asked.
  const [info, setInfo] = useState<TitleInfo | null>();

  const [trailer, setTrailer] = useState<string | null>(null);

  const ask = useCallback(
    () =>
      // A film added a moment ago may still be on its way to the server.
      savesSettled()
        .then(() => fetchEntryInfo(itemId, entryId))
        .catch(() => null)
        .then(setInfo),
    [itemId, entryId],
  );
  useEffect(() => {
    void ask();
  }, [ask]);
  // The trailer link is a bonus: it appears when found, and its absence says nothing.
  useEffect(() => {
    let current = true;
    savesSettled()
      .then(() => fetchEntryTrailer(itemId, entryId))
      .catch(() => null)
      .then((url) => current && setTrailer(url));
    return () => {
      current = false;
    };
  }, [itemId, entryId]);

  return (
    <TitleInfoDialog
      open
      withPoster
      onOpenChange={(open) => !open && onClose()}
      title={title}
      sourceId={`tmdb:movie:${tmdbId}`}
      info={info}
      trailer={trailer}
      onRetry={() => {
        setInfo(undefined);
        void ask();
      }}
    />
  );
}
