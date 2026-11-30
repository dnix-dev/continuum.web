import { Poster } from "@/components/media/Poster";
import { Badge } from "@/components/ui/Badge";
import { PreviewRow } from "./PreviewRow";

export function EpisodePreview() {
  return (
    <>
      <p className="font-semibold">Game of Thrones · Season 2</p>
      <ul className="mt-2 flex flex-col gap-1">
        <PreviewRow done title="1. The North Remembers" />
        <PreviewRow done title="2. The Night Lands" />
        <PreviewRow
          done={false}
          title="3. What Is Dead May Never Die"
          trailing={<Badge>Next</Badge>}
        />
      </ul>
    </>
  );
}

const RANGES = [
  { title: "Chapters 1–100", read: 100 },
  { title: "Chapters 101–200", read: 100 },
  { title: "Chapters 201–300", read: 13 },
];

export function ChapterPreview() {
  return (
    <>
      <p className="font-semibold">Berserk</p>
      <div className="mt-3 rounded-md bg-accent-soft p-3">
        <p className="text-caption text-secondary">Continue from</p>
        <p className="font-medium">Chapter 214</p>
      </div>
      <ul className="mt-2 divide-y divide-border">
        {RANGES.map((range) => (
          <li key={range.title} className="flex min-h-14 items-center gap-3">
            <span className="flex-1 font-medium">{range.title}</span>
            <span className="text-caption text-secondary">
              {range.read}/100
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

const MOVIES = [
  { id: "inception", title: "Inception", year: 2010, kind: "Movie" },
  { id: "s-arrival", title: "Arrival", year: 2016, kind: "Movie" },
  { id: "hg", title: "The Hunger Games", year: 2012, kind: "Collection" },
];

export function MoviePreview() {
  return (
    <>
      <p className="font-semibold">Your library</p>
      <ul className="mt-2 flex flex-col gap-1">
        {MOVIES.map((movie) => (
          <PreviewRow
            key={movie.id}
            done
            leading={<Poster id={movie.id} title={movie.title} />}
            title={movie.title}
            detail={`${movie.kind} · ${movie.year}`}
          />
        ))}
      </ul>
    </>
  );
}
