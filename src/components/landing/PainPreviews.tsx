import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { Badge } from "@/components/ui/Badge";
import { StatusMark } from "@/components/ui/StatusMark";
import type { LandingData } from "@/lib/landingData";
import { PreviewRow } from "./PreviewRow";

function WithPoster({
  id,
  title,
  posterUrl,
  children,
}: {
  id: string;
  title: string;
  posterUrl?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 lg:gap-5">
      <Poster
        id={id}
        title={title}
        src={posterUrl}
        className="w-20 rounded-md lg:w-40"
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function EpisodePreview({
  show,
  titles,
  posterUrl,
}: LandingData["episodes"]) {
  return (
    <WithPoster id="got" title="Game of Thrones" posterUrl={posterUrl}>
      <p className="font-semibold text-balance">{show}</p>
      <ul className="mt-2 flex flex-col gap-1">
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

const RANGES = [
  { title: "Chapters 1–100", read: 100 },
  { title: "Chapters 101–200", read: 41 },
];

export function ChapterPreview({ posterUrl }: { posterUrl?: string }) {
  return (
    <WithPoster id="solo-leveling" title="Solo Leveling" posterUrl={posterUrl}>
      <p className="font-semibold">Solo Leveling · Manhwa</p>
      <div className="mt-3 rounded-md bg-accent-soft p-3">
        <p className="text-caption text-secondary">Continue reading from</p>
        <p className="font-medium">Chapter 142</p>
      </div>
      <ul className="mt-2 divide-y divide-border">
        {RANGES.map((range) => (
          <li key={range.title} className="flex min-h-14 items-center gap-3">
            <StatusMark
              status={range.read === 100 ? "done" : "progress"}
              size="sm"
            />
            <span className="flex-1 font-medium">{range.title}</span>
            <span className="text-caption text-secondary">
              {range.read}/100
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
