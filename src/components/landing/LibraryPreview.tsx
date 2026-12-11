import { DoneIcon, SearchIcon } from "@/components/ui/icons";
import { Cover, PreviewCard } from "./PreviewCard";

const MOVIES = [
  { title: "Inception", year: 2010, cover: "var(--demo-film-1)" },
  { title: "Arrival", year: 2016, cover: "var(--demo-film-2)" },
  { title: "The Hunger Games", year: 2012, cover: "var(--demo-film-3)" },
];

/** The watched list, with its search. A picture: nothing can be typed. */
export function LibraryPreview({
  posters,
}: {
  /** In the order of the films above. */
  posters: (string | undefined)[];
}) {
  return (
    <PreviewCard>
      <p className="flex items-baseline gap-2.5">
        <span className="text-[19px] font-bold text-primary">Your library</span>
        <span className="text-[13px] text-muted">3 movies done</span>
      </p>
      <p className="mt-3 flex h-[42px] items-center gap-2.5 rounded-[13px] bg-hover px-3.5 text-[14.5px] text-muted [&_svg]:size-[18px]">
        <SearchIcon />
        Search your watched list
      </p>
      <div className="mt-1.5 divide-y divide-border">
        {MOVIES.map((movie, index) => (
          <div
            key={movie.title}
            className="flex items-center gap-3 px-1 py-2.5"
          >
            <Cover
              src={posters[index]}
              colour={movie.cover}
              className="h-[58px] w-10 rounded-[9px]"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-bold text-primary">
                {movie.title}
              </span>
              <span className="block text-[13px] text-muted">
                Movie · {movie.year}
              </span>
            </span>
            <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 text-[12.5px] font-semibold text-on-accent [&_svg]:size-3.5">
              <DoneIcon />
              Done
            </span>
          </div>
        ))}
      </div>
    </PreviewCard>
  );
}
