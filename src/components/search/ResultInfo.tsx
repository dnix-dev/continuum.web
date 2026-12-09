"use client";

import { useState } from "react";
import { Poster } from "@/components/media/Poster";
import { InfoIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import { Tip } from "@/components/ui/tip";
import { typeLabel } from "@/lib/mediaTypes";
import { duration, facts } from "@/lib/titleInfo";
import type { SearchResult } from "@/types/media";

/**
 * An information button for a result: opens a panel with everything the search
 * knows about it. The wrapper stops clicks, so a card that opens its title
 * does not open when this is used.
 */
export function ResultInfo({
  result,
  runtime,
  label,
}: {
  result: SearchResult;
  runtime?: number;
  /** Replaces the type, e.g. "Short film" for a movie of that length. */
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const rows = facts([
    ["Type", label ?? typeLabel(result.type)],
    ["Year", result.year],
    ["Runtime", duration(runtime)],
    ["Rating", result.rating && `${result.rating.toFixed(1)} / 10`],
    ["Genres", result.genres?.join(", ")],
  ]);

  return (
    <span onClick={(event) => event.stopPropagation()}>
      <Tip label="Details">
        <button
          type="button"
          aria-label={`Details: ${result.title}`}
          onClick={() => setOpen(true)}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-(--pill-bg-solid) text-(--pill-ink) shadow-(--shadow-deck-pill) transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-surface focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-[18px]"
        >
          <InfoIcon />
        </button>
      </Tip>
      {open && (
        <Modal
          size="lg"
          title={result.title}
          media={
            // Space above, left and below; the right edge meets the details.
            <div className="flex size-full items-center py-5 pl-5">
              <span className="relative block aspect-2/3 h-full w-auto max-w-full overflow-hidden rounded-md sm:h-auto sm:max-h-full sm:w-full">
                <Poster
                  id={result.id}
                  title={result.title}
                  src={result.posterUrl}
                  className="absolute inset-0 size-full rounded-none"
                />
              </span>
            </div>
          }
          onClose={() => setOpen(false)}
        >
          <div className="flex flex-col gap-4">
            <p className="text-secondary">
              {result.overview || "No description available."}
            </p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
              {rows.map(({ label: name, value }) => (
                <div
                  key={name}
                  className={
                    name === "Genres" ? "col-span-2 min-w-0" : "min-w-0"
                  }
                >
                  <dt className="text-caption text-secondary">{name}</dt>
                  <dd className="font-semibold break-words text-primary">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Modal>
      )}
    </span>
  );
}
