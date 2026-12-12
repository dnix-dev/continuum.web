import { useEffect, useState, type ReactNode } from "react";
import { fetchResultTrailer } from "@/app/app/actions";
import { Poster } from "@/components/media/Poster";
import { SourceLink } from "@/components/media/SourceLink";
import { Modal } from "@/components/ui/modal/Modal";
import { PlayIcon } from "@/components/ui/icons";
import { typeLabel } from "@/lib/mediaTypes";
import { duration, facts } from "@/lib/titleInfo";
import type { SearchResult } from "@/types/media";

/**
 * The link to the result's trailer, asked for once when its details open:
 * `null` until it is found, or when there is none.
 */
function useResultTrailer(result: SearchResult) {
  const [found, setFound] = useState<{ id: string; url: string | null }>();
  useEffect(() => {
    let current = true;
    fetchResultTrailer(result.id, result.title, result.year, result.type)
      .then((url) => current && setFound({ id: result.id, url }))
      .catch(() => current && setFound({ id: result.id, url: null }));
    return () => {
      current = false;
    };
  }, [result.id, result.title, result.year, result.type]);
  return found?.id === result.id ? found.url : null;
}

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
  const trailer = useResultTrailer(result);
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
              {trailer && (
                <a
                  href={trailer}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch the trailer for ${result.title}, opens in a new tab`}
                  className="absolute top-2 right-2 z-10 inline-flex h-8 items-center gap-1.5 rounded-full bg-accent px-3 text-[13px] font-semibold text-on-accent shadow-(--shadow-deck-pill) transition-[background-color,color,translate] duration-150 ease-out outline-none hover:-translate-y-px hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 [&_svg]:size-3.5"
                >
                  <PlayIcon />
                  Trailer
                </a>
              )}
            </span>
          </div>
        }
        onClose={onClose}
        footerStart={<SourceLink sourceId={result.id} />}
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
