"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchTitleInfo } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { savesSettled } from "@/context/saveQueue";
import type { TitleInfo } from "@/lib/titleInfo";
import { FactGrid } from "./FactGrid";
import { Overview } from "./Overview";
import { SourceLink } from "./SourceLink";

/**
 * What the source says, on the page itself: the description, the facts as small
 * tiles, the genres as chips, and the link back to the source at the foot.
 */
export function TitleDetails({
  itemId,
  sourceId,
}: {
  itemId: string;
  sourceId: string;
}) {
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
        className="mt-3 flex flex-col gap-2"
      >
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-5 rounded-sm" />
        ))}
      </div>
    );
  }
  if (info === null) {
    return (
      <div role="alert" className="mt-3 flex flex-col items-start gap-2">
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
    <div className="flex flex-col pt-3 min-[720px]:pt-3">
      <Overview text={info.overview ?? "No description available."} compact />
      <FactGrid facts={facts} />
      {genres && genres.length > 0 && (
        <ul aria-label="Genres" className="mt-3 flex flex-wrap gap-1.5">
          {genres.map((genre) => (
            <li
              key={genre}
              className="inline-flex h-7 items-center rounded-full bg-accent-soft px-[11px] text-[12.5px] font-semibold text-accent-hover"
            >
              {genre}
            </li>
          ))}
        </ul>
      )}
      <div className="-mb-1 pt-1.5">
        <SourceLink sourceId={sourceId} />
      </div>
    </div>
  );
}
