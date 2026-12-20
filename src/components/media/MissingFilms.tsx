import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LayoutToggle } from "@/components/views/LayoutToggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import type { ApiFilm } from "@/lib/collectionCheck";
import { MissingFilmRow } from "./MissingFilmRow";
import { MissingFilmTile } from "./MissingFilmTile";

/**
 * One card for the films of a collection that aren't in your list: all of them
 * at once from its header, or one by one, as a list or a grid.
 */
export function MissingFilms({
  films,
  removed,
  runtimes,
  words: [one, many],
  adding,
  onAdd,
}: {
  films: ApiFilm[];
  /** The ones you had and removed, by TMDB id: they are restored, not added. */
  removed: Set<number>;
  runtimes: Record<string, number | undefined>;
  words: [string, string];
  adding: boolean;
  onAdd: (films: ApiFilm[]) => Promise<void>;
}) {
  const [layout] = useLayoutChoice("collection");
  // The one being added by its own button, which shows it is on its way.
  const [pending, setPending] = useState<number>();
  const count = films.length;
  const allRemoved = films.every((film) => removed.has(film.tmdbId));
  const verb = allRemoved ? "Restore" : "Add";
  const label = `${many[0].toUpperCase()}${many.slice(1)} not in your list`;

  const addOne = async (film: ApiFilm) => {
    if (adding) return;
    setPending(film.tmdbId);
    await onAdd([film]);
    setPending(undefined);
  };
  const shared = (film: ApiFilm) => ({
    film,
    runtime: runtimes[`tmdb:movie:${film.tmdbId}`],
    removed: removed.has(film.tmdbId),
    pending: pending === film.tmdbId,
    onAdd: () => void addOne(film),
  });

  return (
    <div className="overflow-hidden rounded-[20px] border border-border bg-surface">
      <div className="flex items-center gap-3 border-b border-border py-3.5 pr-3.5 pl-[18px] max-sm:flex-wrap max-sm:pl-3.5">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold text-primary">
            {count} {count === 1 ? one : many} not in your list
          </p>
          <p className="text-[12.5px] text-muted">
            From this collection · {verb.toLowerCase()}{" "}
            {count === 1 ? "it" : "them"} to track progress
          </p>
        </div>
        {/* As tall as the button beside it: 40px. */}
        <LayoutToggle
          name="collection"
          className="[&_button]:size-8 max-[1024px]:[&_button]:size-9 [&_button_svg]:size-4"
        />
        {count > 1 && (
          <Button
            aria-disabled={adding || undefined}
            aria-label={`${verb} all ${count} ${many}`}
            onClick={() => !adding && void onAdd(films)}
            className="min-h-10 rounded-[12px] px-4 text-[14px] font-semibold shadow-[0_6px_16px_-4px_var(--glow)] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] aria-disabled:opacity-50 max-sm:min-h-12 max-sm:basis-full"
          >
            {verb} all
            <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-surface px-1.5 text-xs font-bold text-(--accent-strong)">
              {count}
            </span>
          </Button>
        )}
      </div>
      {layout === "grid" ? (
        <ul
          aria-label={label}
          className="grid grid-cols-[repeat(auto-fill,minmax(140px,160px))] items-start gap-4 p-4 max-sm:grid-cols-2 max-sm:p-3.5"
        >
          {films.map((film) => (
            <li key={film.tmdbId} className="min-w-0">
              <MissingFilmTile {...shared(film)} />
            </li>
          ))}
        </ul>
      ) : (
        <ul aria-label={label} className="divide-y divide-border">
          {films.map((film) => (
            <li key={film.tmdbId}>
              <MissingFilmRow {...shared(film)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
