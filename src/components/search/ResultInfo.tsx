import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { Modal } from "@/components/ui/modal/Modal";
import { typeLabel } from "@/lib/mediaTypes";
import { duration, facts } from "@/lib/titleInfo";
import type { SearchResult } from "@/types/media";

/**
 * A result's details in a panel: everything the search knows about it, with
 * the button that adds it in the footer. Opened from the grid card.
 */
export function ResultInfo({
  result,
  runtime,
  label,
  footer,
  onClose,
}: {
  result: SearchResult;
  runtime?: number;
  /** Replaces the type, e.g. "Short film" for a movie of that length. */
  label?: string;
  /** The Add button, or what stands in for it. */
  footer?: ReactNode;
  onClose: () => void;
}) {
  const rows = facts([
    ["Type", label ?? typeLabel(result.type)],
    ["Year", result.year],
    ["Runtime", duration(runtime)],
    ["Rating", result.rating && `${result.rating.toFixed(1)} / 10`],
    ["Genres", result.genres?.join(", ")],
  ]);

  return (
    <span onClick={(event) => event.stopPropagation()}>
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
        onClose={onClose}
        footer={footer}
      >
        <div className="flex flex-col gap-4">
          <p className="text-secondary">
            {result.overview || "No description available."}
          </p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
            {rows.map(({ label: name, value }) => (
              <div
                key={name}
                className={name === "Genres" ? "col-span-2 min-w-0" : "min-w-0"}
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
    </span>
  );
}
