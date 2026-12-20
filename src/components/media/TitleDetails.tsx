"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchTitleInfo } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { savesSettled } from "@/context/saveQueue";
import type { TitleInfo } from "@/lib/titleInfo";
import { FactGrid } from "./FactGrid";
import { GenreChips } from "./GenreChips";
import { Overview } from "./Overview";

/**
 * What the source says, on the page itself: the description, the facts as small
 * tiles, the genres as chips, and the link back to the source at the foot.
 */
export function TitleDetails({ itemId }: { itemId: string }) {
  // `undefined` while loading, `null` if the source couldn't be asked.
  const [info, setInfo] = useState<TitleInfo | null>();

  const ask = useCallback(
    () =>
      // A title added a moment ago may still be on its way to the server.
      savesSettled()
        .then(() => fetchTitleInfo(itemId))
        .catch(() => null)
        .then(setInfo),
    [itemId],
  );
  useEffect(() => {
    void ask();
  }, [ask]);

  if (info === undefined) {
    return (
      <div
        role="status"
        aria-label="Loading"
        className="mt-3 flex flex-col gap-2 max-[720px]:col-start-2"
      >
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-5 rounded-sm" />
        ))}
      </div>
    );
  }
  if (info === null) {
    return (
      <div
        role="alert"
        className="mt-3 flex flex-col items-start gap-2 max-[720px]:col-start-2"
      >
        <p className="text-secondary">
          Couldn&apos;t get the details. Check your connection.
        </p>
        <Button
          variant="soft"
          onClick={() => {
            setInfo(undefined);
            void ask();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  // Genres read better as chips than as one long value.
  const genres = info.facts
    .find((fact) => fact.label === "Genres")
    ?.value.split(",")
    .map((genre) => genre.trim())
    .filter(Boolean);
  const facts = info.facts.filter((fact) => fact.label !== "Genres");

  return (
    // On a phone this box is dissolved into the header's grid: the description
    // and the tiles and genres all sit to the right of the poster.
    <div className="flex flex-col pt-1 max-[720px]:contents min-[720px]:flex-1">
      <div className="max-[720px]:col-start-2 max-[720px]:row-start-2 max-[720px]:min-w-0">
        <Overview text={info.overview ?? "No description yet"} compact />
      </div>
      {/* The tiles and genres are pinned to the card's foot, level with the
          poster's bottom edge. */}
      <div className="mt-3 max-[720px]:col-start-2 max-[720px]:row-start-3 max-[720px]:mt-1 max-[720px]:self-end min-[720px]:mt-auto min-[720px]:pt-3">
        <FactGrid facts={facts} />
        {genres && genres.length > 0 && (
          <GenreChips key={genres.join("|")} genres={genres} />
        )}
      </div>
    </div>
  );
}
