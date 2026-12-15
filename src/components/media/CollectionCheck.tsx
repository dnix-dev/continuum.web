"use client";

import { useCoolOff } from "@/lib/useCoolOff";
import { BoldNames } from "@/components/ui/BoldNames";
import { useState } from "react";
import { checkCollection, fetchRuntime } from "@/app/app/actions";
import { Poster } from "@/components/media/Poster";
import { ResultRow } from "@/components/search/ResultCard";
import { useRuntimes } from "@/components/search/useRuntimes";
import { Button } from "@/components/ui/Button";
import { GlobeIcon } from "@/components/ui/icons";
import { LayoutToggle } from "@/components/views/LayoutToggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { filmLabel } from "@/lib/filmLabel";
import { isShortRuntime } from "@/lib/shortFilm";
import {
  compareCollection,
  type ApiFilm,
  type CollectionAnswer,
} from "@/lib/collectionCheck";
import type { MediaItem, SearchResult } from "@/types/media";
import { CheckUpdatesButton } from "./CheckUpdatesButton";
import { CHECK_RESULTS_ID } from "./EpisodeCheck";
import { useLastChecked } from "./useLastChecked";
import { Marquee } from "@/components/ui/Marquee";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;
/**
 * TMDB's collections are lists of movies (its /collection answer and its info
 * panel both say "movies"), so the wording follows that: "movie"/"movies".
 */
const filmWords = (type: MediaItem["type"]): [string, string] =>
  type === "movie" || type === "collection"
    ? ["movie", "movies"]
    : ["film", "films"];
const yearOf = (date?: string) => date?.slice(0, 4);

/** A film of TMDB's as the same result the Add page shows, to reuse its cards. */
const asResult = (film: ApiFilm): SearchResult => ({
  id: `tmdb:movie:${film.tmdbId}`,
  type: "movie",
  title: film.title,
  year: yearOf(film.releaseDate) ? Number(yearOf(film.releaseDate)) : undefined,
  posterUrl: film.posterUrl,
  overview: film.overview,
  rating: film.rating,
});

/**
 * "Check for new films": asks TMDB for this collection's films and sets them
 * beside yours. Films yours lacks are shown as on the Add page, in the same
 * list or grid, and can be added one by one or all together; titles TMDB now
 * names differently can be updated. Nothing changes until you choose to.
 */
export function useCollectionCheck(item: MediaItem) {
  const { addMovie } = useLibrary();
  const { show } = useToast();
  // `undefined` before asking, `null` if TMDB couldn't be asked.
  const [answer, setAnswer] = useState<CollectionAnswer | null>();
  const [checking, setChecking] = useState(false);
  const coolOff = useCoolOff();
  const [lastChecked, markChecked] = useLastChecked(item.id);
  // The films TMDB has that yours lacks are pointed to until looked at.
  const [seen, setSeen] = useState(false);

  const check = async () => {
    setChecking(true);
    setSeen(false);
    const found = await checkCollection(item.id).catch(() => null);
    if (found && !found.found && found.limited) {
      show({
        variant: "info",
        title: "Slow down a little",
        description: found.limited.wait
          ? `Please wait ${found.limited.wait} ${found.limited.wait === 1 ? "second" : "seconds"} and try again.`
          : "Please wait a minute and try again.",
      });
      // Nothing was asked, so the last answer stands; the button rests.
      coolOff.start(found.limited.wait ?? 60);
      setChecking(false);
      return;
    }
    setAnswer(found);
    if (found?.found) {
      markChecked();
      const { missing, outdated } = compareCollection(
        item.entries,
        found.films,
      );
      if (!missing.length && !outdated.length) {
        // The films the collection had from the source, marked with the globe.
        const original = item.entries.filter(
          (entry) => entry.tmdbId && !entry.addedAt,
        ).length;
        const words = filmWords(item.type);
        show({
          variant: "success",
          title: "Up to date",
          description: (
            <>
              Your list matches the source (
              {plural(found.films.length, ...words)}).
              {original > 0 && (
                <>
                  {" "}
                  {plural(original, ...words)} {original === 1 ? "is" : "are"}{" "}
                  marked with <GlobeIcon /> from the original list.
                </>
              )}
            </>
          ),
        });
      }
    }
    setChecking(false);
  };
  // Worked out from the list as it is now, so adding a film clears it.
  const diff =
    answer?.found === true
      ? compareCollection(item.entries, answer.films)
      : undefined;
  // Running times, asked for the films shown (TMDB's list has none), so a film
  // is added as the movie or short film TMDB says it is.
  const runtimes = useRuntimes(diff ? diff.missing.map(asResult) : []);
  const [adding, setAdding] = useState(false);
  const add = async (films: ApiFilm[]) => {
    setAdding(true);
    // Ones not yet in are asked for now; one that can't be asked has no label.
    const times = await Promise.all(
      films.map(
        (film) =>
          runtimes[asResult(film).id] ??
          fetchRuntime(asResult(film).id).catch(() => undefined),
      ),
    );
    films.forEach((film, i) =>
      addMovie(item.id, film.title, yearOf(film.releaseDate), {
        tmdbId: film.tmdbId,
        // The whole date, as the films TMDB lists itself show it.
        releaseDate: film.releaseDate,
        runtime: times[i],
        isShort: isShortRuntime(times[i]),
        // From the source's list, so it is marked with the globe.
        fromSource: true,
      }),
    );
    setAdding(false);
    show({
      variant: "success",
      title:
        films.length === 1
          ? "Added to collection"
          : `Added ${plural(films.length, ...filmWords(item.type))} to collection`,
      description: (
        <BoldNames names={[films.length === 1 ? films[0].title : item.title]} />
      ),
    });
  };

  const missing = diff?.missing.length ?? 0;
  const fresh =
    missing > 0 && !seen
      ? {
          count: missing,
          noun: filmWords(item.type)[1],
          onOpen: () => {
            setSeen(true);
            document
              .getElementById(CHECK_RESULTS_ID)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          },
        }
      : undefined;

  return {
    answer,
    diff,
    runtimes,
    checking,
    waitLeft: coolOff.left,
    check,
    adding,
    add,
    lastChecked,
    fresh,
  };
}

export type CollectionCheckState = ReturnType<typeof useCollectionCheck>;

/** The icon button for the title's header; its words are the tooltip. */
export function CollectionCheckButton({
  state: { checking, waitLeft, check, lastChecked, fresh },
}: {
  state: CollectionCheckState;
}) {
  return (
    <CheckUpdatesButton
      checking={checking}
      waitLeft={waitLeft}
      onCheck={() => void check()}
      lastChecked={lastChecked}
      fresh={fresh}
    />
  );
}

/** One missing film as a poster tile, in the same grid as a collection's own films. */
function CheckGridTile({
  film,
  runtime,
  busy,
  restore,
  onAdd,
}: {
  film: ApiFilm;
  runtime?: number;
  busy: boolean;
  restore: boolean;
  onAdd: () => void;
}) {
  const meta = [yearOf(film.releaseDate), filmLabel(runtime)]
    .filter(Boolean)
    .join(" · ");
  const words = restore ? "Restore" : "Add to collection";
  return (
    <div className="flex min-w-0 flex-col">
      <span className="relative block aspect-2/3 w-full overflow-hidden rounded-md bg-hover shadow-(--shadow-media)">
        <Poster
          id={`tmdb:movie:${film.tmdbId}`}
          title={film.title}
          src={film.posterUrl}
          className="absolute inset-0 size-full rounded-none text-large-title"
        />
      </span>
      <span className="mt-2.5 flex min-w-0 flex-col">
        <span className="min-w-0 text-[0.84375rem] leading-[1.3] font-semibold">
          <Marquee>{film.title}</Marquee>
        </span>
        {meta && (
          <span className="mt-[3px] min-w-0 text-[0.75rem] text-secondary">
            <Marquee>{meta}</Marquee>
          </span>
        )}
      </span>
      <Button
        variant={restore ? "soft" : undefined}
        disabled={busy}
        aria-label={`${words}: ${film.title}`}
        onClick={onAdd}
        className="mt-2.5 min-h-10 w-full rounded-[12px] text-sm font-semibold"
      >
        {words}
      </Button>
    </div>
  );
}

/** What the check found, under the Continue row. */
export function CollectionCheckResults({
  item,
  state: { answer, diff, runtimes, adding, add },
}: {
  item: MediaItem;
  state: CollectionCheckState;
}) {
  const { renameEntry } = useLibrary();
  const { show } = useToast();
  const [layout] = useLayoutChoice("collection");
  // Nothing to show when the list matches the source, or no check has run.
  const shown =
    answer === null ||
    answer?.found === false ||
    (diff?.missing.length ?? 0) > 0 ||
    (diff?.outdated.length ?? 0) > 0;
  if (answer === undefined || !shown) return null;

  // Films this collection had and the user removed; they come back as Restore.
  const removed = new Set(item.removedFilms ?? []);

  return (
    <section
      id={CHECK_RESULTS_ID}
      aria-label="Collection check"
      className="scroll-mt-4"
    >
      <div role="status" className="flex w-full flex-col gap-4">
        {answer === null && (
          <p className="text-secondary">
            Couldn&apos;t reach TMDB. Check your connection and try again.
          </p>
        )}
        {answer?.found === false && (
          <p className="text-secondary">
            This isn&apos;t part of a TMDB collection, so there is nothing to
            compare it with.
          </p>
        )}
        {diff && diff.missing.length > 0 && (
          <div className="flex flex-col gap-3 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold text-primary">
                {plural(diff.missing.length, ...filmWords(item.type))} not in
                your list
              </p>
              <div className="flex items-center gap-2">
                <LayoutToggle name="collection" />
                {diff.missing.length > 1 && (
                  <Button
                    disabled={adding}
                    onClick={() => void add(diff.missing)}
                  >
                    Add all{" "}
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-surface px-2 text-xs font-bold text-primary">
                      {diff.missing.length}
                    </span>
                  </Button>
                )}
              </div>
            </div>
            {layout === "grid" ? (
              // The same grid as a collection's own: posters, with the title below.
              <ul
                aria-label={`${filmWords(item.type)[1][0].toUpperCase()}${filmWords(item.type)[1].slice(1)} not in your list`}
                className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] items-start gap-x-[18px] gap-y-[26px]"
              >
                {diff.missing.map((film) => (
                  <li key={film.tmdbId} className="min-w-0">
                    <CheckGridTile
                      film={film}
                      runtime={runtimes[asResult(film).id]}
                      busy={adding}
                      restore={removed.has(film.tmdbId)}
                      onAdd={() => void add([film])}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <ul
                aria-label={`${filmWords(item.type)[1][0].toUpperCase()}${filmWords(item.type)[1].slice(1)} not in your list`}
                className="flex flex-col gap-2"
              >
                {diff.missing.map((film) => (
                  <li key={film.tmdbId} className="@container">
                    <ResultRow
                      result={asResult(film)}
                      label={filmLabel(runtimes[asResult(film).id])}
                      runtime={runtimes[asResult(film).id]}
                      added={false}
                      adding={false}
                      busy={adding}
                      addLabel={removed.has(film.tmdbId) ? "Restore" : "Add"}
                      restore={removed.has(film.tmdbId)}
                      onAdd={() => void add([film])}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {diff && diff.outdated.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold text-primary">
                {plural(diff.outdated.length, "title", "titles")} differ from
                TMDB
              </p>
              <Button
                variant="soft"
                onClick={() => {
                  diff.outdated.forEach(({ entry, title }) =>
                    renameEntry(item.id, entry.id, title),
                  );
                  show({ variant: "success", title: "Titles updated" });
                }}
              >
                Use TMDB&apos;s{" "}
                {diff.outdated.length === 1 ? "title" : "titles"}
              </Button>
            </div>
            <ul aria-label="Titles that differ" className="flex flex-col gap-2">
              {diff.outdated.map(({ entry, title, film }) => (
                <li
                  key={entry.id}
                  className="flex items-center gap-3 rounded-lg bg-surface p-3 shadow-sm"
                >
                  <Poster
                    id={`tmdb:movie:${film.tmdbId}`}
                    title={title}
                    src={film.posterUrl}
                    className="aspect-2/3 w-12 shrink-0 rounded-md sm:w-14"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-caption text-secondary line-through">
                      {entry.title}
                    </p>
                    <p className="font-semibold break-words">{title}</p>
                    <p className="text-caption text-secondary">
                      {yearOf(film.releaseDate) ?? "Date unknown"}
                      {film.rating && ` · ★ ${film.rating.toFixed(1)}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
