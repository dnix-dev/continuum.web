import { useEffect, useState, type ReactNode } from "react";
import { fetchResultFilms, fetchResultTrailer } from "@/app/app/actions";
import { Poster } from "@/components/media/Poster";
import { SourceLink } from "@/components/media/SourceLink";
import { PosterViewer } from "@/components/media/PosterViewer";
import { Modal } from "@/components/ui/modal/Modal";
import { Marquee } from "@/components/ui/Marquee";
import { Skeleton } from "@/components/ui/Skeleton";
import { ExternalIcon, FilmIcon, PlayIcon } from "@/components/ui/icons";
import { ViewToggle, type View } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { cn } from "@/lib/cn";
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
  const isCollection = result.type === "collection";
  const [viewing, setViewing] = useState(false);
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
        roomy={isCollection}
        mediaFromSm={isCollection}
        stackedFooter
        footerStartOnPhone={isCollection}
        insetFooterLine={!isCollection}
        titleOneLine
        title={result.title}
        media={
          // Space above, left and below; the right edge meets the details.
          isCollection ? (
            <CollectionPoster
              result={result}
              films={films}
              poster={result.posterUrl ?? films?.[0]?.posterUrl}
            />
          ) : (
            <div className="flex size-full items-center py-5 pl-5 max-sm:p-0">
              <span className="relative block aspect-2/3 h-full w-auto max-w-full overflow-hidden rounded-md max-sm:aspect-auto max-sm:w-full max-sm:max-w-none max-sm:rounded-none sm:aspect-auto sm:h-full sm:w-full">
                <Poster
                  id={result.id}
                  title={result.title}
                  src={result.posterUrl}
                  className="absolute inset-0 size-full rounded-none"
                />
                {result.posterUrl && (
                  <ViewPosterButton
                    title={result.title}
                    onClick={() => setViewing(true)}
                    className="absolute inset-0 sm:hidden"
                  />
                )}
                {trailer && (
                  <a
                    href={trailer}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch the trailer for ${result.title}, opens in a new tab`}
                    className="absolute top-2 right-2 z-10 inline-flex h-9 items-center gap-1.5 rounded-md bg-surface px-3 text-[13px] font-semibold text-secondary shadow-sm transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:text-primary hover:shadow-md focus-visible:shadow-(--shadow-add-focus) max-sm:top-auto max-sm:right-3 max-sm:bottom-3 [&_svg]:size-3.5 [&_svg]:shrink-0"
                  >
                    <PlayIcon />
                    Trailer
                    {/* It opens in a new tab. */}
                    <ExternalIcon />
                  </a>
                )}
              </span>
            </div>
          )
        }
        onClose={close}
        footerStart={<SourceLink sourceId={result.id} button />}
        footer={footer}
      >
        {isCollection ? (
          <CollectionBody
            result={result}
            films={films}
            view={filmView}
            onView={setFilmView}
            poster={result.posterUrl ?? films?.[0]?.posterUrl}
            onViewPoster={() => setViewing(true)}
          />
        ) : (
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
        )}
        {viewing && (result.posterUrl ?? films?.[0]?.posterUrl) && (
          <PosterViewer
            title={result.title}
            src={(result.posterUrl ?? films?.[0]?.posterUrl)!}
            onClose={() => setViewing(false)}
          />
        )}
      </Modal>
    </span>
  );
}

type Film = { title: string; releaseDate?: string; posterUrl?: string };

const FILM_CHIP =
  "inline-flex h-[22px] items-center rounded-full bg-hover px-2.5 text-xs font-semibold text-secondary";

/** A collection's details: its chips, its description and the films in it. */
function CollectionBody({
  result,
  films,
  view,
  onView,
  poster,
  onViewPoster,
}: {
  result: SearchResult;
  films: Film[] | null | undefined;
  view: View;
  onView: (view: View) => void;
  poster?: string;
  onViewPoster: () => void;
}) {
  const count = films?.length;
  return (
    <div className="flex flex-col">
      <div className="flex items-start gap-4">
        {/* A phone has no picture column: the poster sits beside the words. */}
        <span className="relative block w-[84px] shrink-0 overflow-hidden rounded-md ring-1 shadow-md ring-border sm:hidden">
          <Poster
            id={result.id}
            title={result.title}
            src={poster}
            className="aspect-2/3 w-full rounded-none"
          />
          {poster && (
            <ViewPosterButton
              title={result.title}
              onClick={onViewPoster}
              className="absolute inset-0"
            />
          )}
        </span>
        <div className="min-w-0 flex-1">
          {/* A desktop shows these under the poster. */}
          <div className="flex flex-wrap items-center gap-2 sm:hidden">
            <CollectionChip />
            {count !== undefined && count !== null && (
              <CountChip count={count} />
            )}
          </div>
          <p className="mt-3 text-[0.90625rem] leading-[1.55] text-secondary sm:mt-0">
            {result.overview || "No description available."}
          </p>
        </div>
      </div>
      <section className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-[0.9375rem] font-bold text-primary">
            Films in this collection
            {count ? (
              <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-on-accent">
                {count}
              </span>
            ) : null}
          </h3>
          {films && films.length > 0 && (
            <ViewToggle
              size="sm"
              shortcuts={false}
              value={view}
              onValueChange={onView}
              className="shrink-0"
            />
          )}
        </div>
        <div
          role="region"
          aria-label="Films in this collection"
          tabIndex={0}
          className="focus-visible:rounded-lg focus-visible:shadow-[0_0_0_3px_var(--ring)] focus-visible:outline-none sm:-mr-1.5 sm:max-h-[min(440px,55vh)] sm:[scrollbar-width:thin] sm:[scrollbar-color:color-mix(in_srgb,var(--color-muted)_45%,transparent)_transparent] sm:overflow-y-auto sm:pr-1.5"
        >
          {films === undefined ? (
            // The same shape as what is coming, in the view that was chosen.
            view === "grid" ? (
              <div
                aria-busy="true"
                className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] sm:gap-4"
              >
                {[0, 1, 2, 3].map((n) => (
                  <div key={n} className="min-w-0 max-sm:last:hidden">
                    <Skeleton className="aspect-2/3 w-full rounded-lg" />
                    <Skeleton className="mt-2.5 h-4 w-full" />
                    <Skeleton className="mt-1.5 h-3.5 w-2/3" />
                  </div>
                ))}
              </div>
            ) : (
              <div aria-busy="true" className="mt-3 flex flex-col gap-2">
                {[0, 1, 2].map((n) => (
                  <Skeleton key={n} className="h-20 w-full rounded-lg" />
                ))}
              </div>
            )
          ) : films === null ? (
            <p className="mt-3 text-secondary">
              Couldn&apos;t load the films. Try again in a moment.
            </p>
          ) : films.length === 0 ? (
            <p className="mt-3 text-secondary">No films listed yet.</p>
          ) : view === "grid" ? (
            <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] sm:gap-4">
              {films.map((film, index) => (
                <li key={`${film.title}-${index}`} className="min-w-0">
                  <span className="relative block overflow-hidden rounded-lg shadow-md transition-shadow duration-(--dur-fast) ease-(--ease) hover:shadow-lg motion-reduce:transition-none">
                    <Poster
                      id={`${result.id}:${index}`}
                      title={film.title}
                      src={film.posterUrl}
                      fallback={<FilmTile />}
                      className="aspect-2/3 w-full rounded-none"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 left-1.5 flex size-6 items-center justify-center rounded-md bg-surface text-xs font-bold text-primary shadow-sm"
                    >
                      {index + 1}
                    </span>
                  </span>
                  <p className="mt-2.5 min-w-0 text-[0.84375rem] leading-snug font-semibold text-primary">
                    <Marquee>{film.title}</Marquee>
                  </p>
                  <p className="mt-0.5 text-[0.78rem] text-secondary tabular-nums">
                    {typeLabel("movie")}
                    {film.releaseDate && ` · ${film.releaseDate.slice(0, 4)}`}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <ol className="mt-3 flex flex-col gap-2">
              {films.map((film, index) => (
                <li
                  key={`${film.title}-${index}`}
                  className="flex min-w-0 items-center gap-3.5 rounded-lg border border-border bg-surface py-2 pr-3.5 pl-2.5"
                >
                  <span className="w-[22px] shrink-0 text-center text-[13px] font-semibold text-muted tabular-nums">
                    {index + 1}
                  </span>
                  <Poster
                    id={`${result.id}:${index}`}
                    title={film.title}
                    src={film.posterUrl}
                    fallback={<FilmTile className="h-16 w-11 rounded-[9px]" />}
                    className="h-16 w-11 shrink-0 rounded-[9px] ring-1 ring-border"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="min-w-0 text-[0.90625rem] leading-snug font-semibold text-primary">
                      <Marquee>{film.title}</Marquee>
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-[0.78rem] text-secondary">
                      <span className={FILM_CHIP}>{typeLabel("movie")}</span>
                      {film.releaseDate && (
                        <span className="tabular-nums">
                          {film.releaseDate.slice(0, 4)}
                        </span>
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}

/** Stands in for a film with no poster, keeping the 2:3 shape. */
function FilmTile({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex aspect-2/3 w-full items-center justify-center bg-hover text-muted [&_svg]:size-6",
        className,
      )}
    >
      <FilmIcon />
    </span>
  );
}

/** The collection's poster at the top of the side column, with its facts under it. */
function CollectionPoster({
  result,
  films,
  poster,
}: {
  result: SearchResult;
  films: Film[] | null | undefined;
  poster?: string;
}) {
  return (
    // The bottom padding keeps the link's place, so a short panel (while the
    // films load) never draws it over the chips.
    <div className="relative flex size-full flex-col items-start pt-6 pb-[5.75rem] pl-7 max-sm:pb-0">
      <span className="relative block aspect-2/3 w-[260px] overflow-hidden rounded-lg ring-1 shadow-md ring-border">
        <Poster
          id={result.id}
          title={result.title}
          src={poster}
          className="absolute inset-0 size-full rounded-none"
        />
      </span>
      <div className="mt-3.5 flex w-[260px] flex-wrap gap-2">
        <CollectionChip />
        {films && films.length > 0 && <CountChip count={films.length} />}
      </div>
      {/* The footer's line, carried across this column to the edge. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[76px] border-t border-border max-sm:hidden"
      />
      {/* A desktop's link stands at the bottom of this column, on the line of
          the Add button; a phone's is in the footer. */}
      <SourceLink
        sourceId={result.id}
        button
        className="absolute bottom-4 left-7 h-11 max-sm:hidden"
      />
    </div>
  );
}

/** Says what kind of title it is, in the accent. */
function CollectionChip() {
  return (
    <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-(--soft2) px-2.5 text-[13px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-3.5">
      <span aria-hidden="true" className="contents">
        <FilmIcon />
      </span>
      Collection
    </span>
  );
}

function CountChip({ count }: { count: number }) {
  return (
    <span className="inline-flex h-[26px] items-center rounded-full bg-hover px-2.5 text-[13px] font-semibold text-secondary">
      {count} {count === 1 ? "movie" : "movies"}
    </span>
  );
}

/** Covers a poster on a phone: a tap opens it large, as on a title's page. */
function ViewPosterButton({
  title,
  onClick,
  className,
}: {
  title: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      // The sheet can still be pulled down from here.
      data-drag-through
      aria-label={`View the poster for ${title}`}
      className={cn(
        "z-[5] cursor-zoom-in outline-none focus-visible:shadow-(--shadow-add-focus)",
        className,
      )}
    />
  );
}
