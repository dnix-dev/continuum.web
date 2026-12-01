"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchEntryInfo } from "@/app/app/actions";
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

  return (
    <TitleInfoDialog
      open
      withPoster
      onOpenChange={(open) => !open && onClose()}
      title={title}
      sourceId={`tmdb:movie:${tmdbId}`}
      info={info}
      onRetry={() => {
        setInfo(undefined);
        void ask();
      }}
    />
  );
}
