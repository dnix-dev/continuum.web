import { Poster } from "@/components/media/Poster";
import type { ApiFilm } from "@/lib/collectionCheck";
import { filmLabel } from "@/lib/filmLabel";
import { MissingFilmButton } from "./MissingFilmButton";

/** A missing film as a poster tile. */
export function MissingFilmTile({
  film,
  runtime,
  removed,
  pending,
  onAdd,
}: {
  film: ApiFilm;
  runtime?: number;
  removed: boolean;
  pending: boolean;
  onAdd: () => void;
}) {
  const meta = [
    film.releaseDate?.slice(0, 4),
    filmLabel(runtime),
    film.rating && `★ ${film.rating.toFixed(1)}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex min-w-0 flex-col">
      <span className="relative block aspect-2/3 w-full overflow-hidden rounded-[12px] bg-hover">
        <Poster
          id={`tmdb:movie:${film.tmdbId}`}
          title={film.title}
          src={film.posterUrl}
          className="absolute inset-0 size-full rounded-none text-large-title"
        />
      </span>
      <p
        title={film.title}
        className="mt-2.5 truncate text-[13.5px] font-bold text-primary"
      >
        {film.title}
      </p>
      {meta && <p className="truncate text-[12px] text-muted">{meta}</p>}
      <MissingFilmButton
        title={film.title}
        removed={removed}
        pending={pending}
        onAdd={onAdd}
        className="mt-2.5 w-full"
      />
    </div>
  );
}
