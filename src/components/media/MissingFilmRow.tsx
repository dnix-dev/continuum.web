import { useState } from "react";
import { Poster } from "@/components/media/Poster";
import { ResultInfo } from "@/components/search/ResultInfo";
import type { ApiFilm } from "@/lib/collectionCheck";
import { filmLabel } from "@/lib/filmLabel";
import { typeLabel } from "@/lib/mediaTypes";
import { duration } from "@/lib/titleInfo";
import { MissingFilmButton } from "./MissingFilmButton";

/** A missing film as a row; pressing it opens its details. */
export function MissingFilmRow({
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
  const [info, setInfo] = useState(false);
  const year = film.releaseDate?.slice(0, 4);
  const label = filmLabel(runtime);
  const meta = [
    label ?? typeLabel("movie"),
    year,
    runtime && duration(runtime),
    film.rating && `★ ${film.rating.toFixed(1)}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const button = { title: film.title, removed, pending, onAdd };

  return (
    <div className="group relative flex min-h-20 items-center gap-3.5 py-2.5 pr-3.5 pl-[18px] max-sm:pl-3.5 [@media(hover:hover)]:hover:bg-tint">
      <Poster
        id={`tmdb:movie:${film.tmdbId}`}
        title={film.title}
        src={film.posterUrl}
        className="h-[60px] w-[42px] shrink-0 rounded-[9px]"
      />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          aria-haspopup="dialog"
          title={film.title}
          onClick={() => setInfo(true)}
          // Its `after` layer covers the row; the button beside sits above it.
          className="block w-full cursor-pointer rounded-sm text-left text-[14px] font-bold text-primary outline-none after:absolute after:inset-0 focus-visible:shadow-[0_0_0_3px_var(--ring)] [@media(hover:hover)]:group-hover:text-(--accent-strong)"
        >
          <span className="line-clamp-2 sm:line-clamp-1">{film.title}</span>
        </button>
        <p className="mt-1 truncate text-[12.5px] text-muted">{meta}</p>
      </div>
      <MissingFilmButton {...button} className="relative z-10" />
      {info && (
        <ResultInfo
          result={{
            id: `tmdb:movie:${film.tmdbId}`,
            type: "movie",
            title: film.title,
            year: year ? Number(year) : undefined,
            posterUrl: film.posterUrl,
            overview: film.overview,
            rating: film.rating,
          }}
          runtime={runtime}
          label={label}
          onClose={() => setInfo(false)}
          footer={<MissingFilmButton {...button} className="min-h-11 px-5" />}
        />
      )}
    </div>
  );
}
