import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { Badge } from "@/components/ui/Badge";
import { StatusMark } from "@/components/ui/StatusMark";
import { chapterExample } from "@/lib/chapterExample";
import type { LandingData } from "@/lib/landingData";
import { typeLabel } from "@/lib/mediaTypes";
import { PreviewRow } from "./PreviewRow";

/**
 * Poster beside an example. It stretches to the example's height, trimming its
 * sides if need be. On phones the heading sits above both, to keep that small.
 */
function WithPoster({
  id,
  title,
  posterUrl,
  heading,
  children,
}: {
  id: string;
  title: string;
  posterUrl?: string;
  heading: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 lg:grid-rows-[auto_1fr] lg:gap-x-5">
      <p className="col-span-2 font-semibold text-balance lg:col-span-1 lg:col-start-2">
        {heading}
      </p>
      <Poster
        id={id}
        title={title}
        src={posterUrl}
        className="col-start-1 row-start-2 aspect-auto h-auto min-h-36 w-24 self-stretch rounded-md sm:w-28 lg:row-span-2 lg:row-start-1 lg:min-h-60 lg:w-40"
      />
      <div className="min-w-0 lg:col-start-2">{children}</div>
    </div>
  );
}

export function EpisodePreview({
  show,
  titles,
  posterUrl,
}: LandingData["episodes"]) {
  return (
    <WithPoster id={show} title={show} posterUrl={posterUrl} heading={show}>
      <ul className="flex flex-col gap-1">
        {titles.map((title, i) => {
          const next = i === titles.length - 1;
          return (
            <PreviewRow
              key={title}
              done={!next}
              title={title}
              trailing={next && <Badge>Next</Badge>}
            />
          );
        })}
      </ul>
    </WithPoster>
  );
}

export function ChapterPreview({
  title,
  type,
  posterUrl,
  total,
}: LandingData["chapters"]) {
  const { next, ranges } = chapterExample(total);
  return (
    <WithPoster
      id={title}
      title={title}
      posterUrl={posterUrl}
      heading={`${title} · ${typeLabel(type)}`}
    >
      <div className="rounded-md bg-accent-soft p-3">
        <p className="text-caption text-secondary">Continue reading from</p>
        <p className="font-medium">Chapter {next}</p>
      </div>
      <ul className="mt-2 divide-y divide-border">
        {ranges.map((range) => (
          <li key={range.title} className="flex min-h-14 items-center gap-3">
            <StatusMark
              status={range.read === range.size ? "done" : "progress"}
              size="sm"
            />
            {/* On phones the count goes under, so the range stays whole. */}
            <span className="flex min-w-0 flex-1 flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-3">
              <span className="text-caption font-medium whitespace-nowrap lg:text-body">
                {range.title}
              </span>
              <span className="text-caption text-secondary">
                {range.read}/{range.size}
                <span className="sr-only"> read</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </WithPoster>
  );
}

export function MoviePreview({ movies }: { movies: LandingData["movies"] }) {
  return (
    <>
      <p className="font-semibold">Your library</p>
      <ul className="mt-2 flex flex-col gap-1">
        {movies.map((movie) => (
          <PreviewRow
            key={movie.id}
            done
            leading={
              movie.posterUrl && (
                <Poster
                  id={movie.id}
                  title={movie.title}
                  src={movie.posterUrl}
                />
              )
            }
            title={movie.title}
            detail={movie.year ? `Movie · ${movie.year}` : "Movie"}
          />
        ))}
      </ul>
    </>
  );
}
