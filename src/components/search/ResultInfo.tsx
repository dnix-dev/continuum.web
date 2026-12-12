import { useEffect, useState, type ReactNode } from "react";
import { fetchResultFilms, fetchResultTrailer } from "@/app/app/actions";
import { Poster } from "@/components/media/Poster";
import { SourceLink } from "@/components/media/SourceLink";
import { Modal } from "@/components/ui/modal/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { PlayIcon } from "@/components/ui/icons";
import { ViewToggle, type View } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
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
 * The films of a collection result, asked for once when its details open:
 * `undefined` while asking, `null` if they couldn't be asked.
 */
function useCollectionFilms(result: SearchResult) {
  const [found, setFound] = useState<{
    id: string;
    films: { title: string; releaseDate?: string; posterUrl?: string }[] | null;
  }>();
  const isCollection = result.type === "collection";
  useEffect(() => {
    if (!isCollection) return;
    let current = true;
    fetchResultFilms(result.id)
      .then((films) => current && setFound({ id: result.id, films }))
      .catch(() => current && setFound({ id: result.id, films: null }));
    return () => {
      current = false;
    };
  }, [result.id, isCollection]);
  return found?.id === result.id ? found.films : undefined;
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
  const films = useCollectionFilms(result);
  const [appView, setAppView] = useLayoutChoice("search");
  // Changing the app's view redraws the cards and would close this panel, so
  // the choice is held here and handed to the app when the panel closes.
  const [picked, setFilmView] = useState<View>();
  const filmView = picked ?? appView;
  const close = () => {
    if (picked && picked !== appView) setAppView(picked);
    onClose();
  };
  const rows = facts([
    ["Type", label ?? typeLabel(result.type)],
    ["Year", result.year],
    ["Runtime", duration(runtime)],
    ["Rating", result.rating && `${result.rating.toFixed(1)} / 10`],
    ["Genres", result.genres?.join(", ")],
  ]);

  return (
    // Takes no room of its own in a row, which spaces its children.
    <span className="contents" onClick={(event) => event.stopPropagation()}>
      <Modal
        size="wide"
        roomy={result.type === "collection"}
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
        onClose={close}
        footerStart={<SourceLink sourceId={result.id} />}
        footer={footer}
      >
        <div className="flex flex-col gap-4">
          <p className="text-secondary">
            {result.overview || "No description available."}
          </p>
          {result.type === "collection" && (
            <section aria-label="Films in this collection">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-caption text-secondary">
                  Films in this collection
                  {films ? ` (${films.length})` : ""}
                </h3>
                {films && films.length > 0 && (
                  <ViewToggle
                    size="sm"
                    shortcuts={false}
                    value={filmView}
                    onValueChange={setFilmView}
                    className="shrink-0"
                  />
                )}
              </div>
              {films === undefined ? (
                <div aria-busy="true" className="mt-2 flex flex-col gap-2">
                  {[0, 1, 2].map((n) => (
                    <Skeleton key={n} className="h-5 w-3/4" />
                  ))}
                </div>
              ) : films === null ? (
                <p className="mt-1 text-secondary">
                  Couldn&apos;t load the films. Try again in a moment.
                </p>
              ) : films.length === 0 ? (
                <p className="mt-1 text-secondary">No films listed yet.</p>
              ) : filmView === "grid" ? (
                <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {films.map((film, index) => (
                    <li key={`${film.title}-${index}`} className="min-w-0">
                      <Poster
                        id={`${result.id}:${index}`}
                        title={film.title}
                        src={film.posterUrl}
                        className="aspect-[2/3] w-full rounded-md"
                      />
                      <p className="mt-1.5 text-caption leading-snug font-semibold break-words text-primary">
                        {film.title}
                      </p>
                      <p className="text-caption text-secondary tabular-nums">
                        {typeLabel("movie")}
                        {film.releaseDate &&
                          ` · ${film.releaseDate.slice(0, 4)}`}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <ol className="mt-1 flex flex-col gap-1">
                  {films.map((film, index) => (
                    <li
                      key={`${film.title}-${index}`}
                      className="flex min-w-0 items-baseline gap-2"
                    >
                      <span className="w-5 shrink-0 text-right text-caption text-muted tabular-nums">
                        {index + 1}
                      </span>
                      <span className="min-w-0 font-semibold break-words text-primary">
                        {film.title}
                      </span>
                      <span className="shrink-0 text-secondary tabular-nums">
                        {typeLabel("movie")}
                        {film.releaseDate &&
                          ` · ${film.releaseDate.slice(0, 4)}`}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}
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
