import { StatusBar } from "./StatusBar";
import { chapterExample } from "@/lib/chapterExample";
import type { LandingData } from "@/lib/landingData";
import { typeLabel } from "@/lib/mediaTypes";
import { AccentPill, CheckItem, Checklist } from "./DemoCard";
import { LibraryCard } from "./LibraryCard";
import { MediaCard } from "./MediaCard";

// The example's season has this many episodes; only the first few are shown.
const SEASON_EPISODES = 8;

export function EpisodePreview({
  show,
  titles,
  posterUrl,
}: LandingData["episodes"]) {
  // "Trinity · Season 1" becomes a name and a line about how far you are.
  const [name, season = "Season 1"] = show.split(" · ");
  const next = titles[titles.length - 1];
  return (
    <MediaCard
      id={show}
      title={name}
      meta={`${season} · ${titles.length} of ${SEASON_EPISODES} episodes`}
      posterUrl={posterUrl}
      resumeLabel="Continue from"
      resumeValue={`Episode ${titles.length}`}
    >
      <Checklist label={`${name}, ${season}`}>
        {titles.map((title) => (
          <CheckItem
            key={title}
            state={title === next ? "current" : "done"}
            trailing={title === next && <AccentPill>Next</AccentPill>}
          >
            {title}
          </CheckItem>
        ))}
      </Checklist>
    </MediaCard>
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
    <MediaCard
      id={title}
      title={title}
      meta={`${typeLabel(type)} · ${next - 1} of ${total} chapters`}
      posterUrl={posterUrl}
      resumeLabel="Continue reading from"
      resumeValue={`Chapter ${next}`}
    >
      <Checklist label={`${title}, chapters`}>
        {ranges.map((range) => {
          const done = range.read === range.size;
          return (
            <CheckItem
              key={range.title}
              state={done ? "done" : "current"}
              trailing={
                <span className="flex shrink-0 items-center gap-3">
                  <StatusBar
                    label={range.title}
                    value={range.read}
                    max={range.size}
                  />
                  <span className="text-caption text-muted tabular-nums">
                    {range.read}/{range.size}
                    <span className="sr-only"> read</span>
                  </span>
                </span>
              }
            >
              {range.title}
            </CheckItem>
          );
        })}
      </Checklist>
    </MediaCard>
  );
}

export function MoviePreview({ movies }: { movies: LandingData["movies"] }) {
  return <LibraryCard movies={movies} />;
}
