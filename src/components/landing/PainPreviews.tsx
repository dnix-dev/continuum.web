// The sample content of the three cards. It is written here on purpose; only the
// cover art comes from outside, and nothing is read from a library.
import { Bar, NextTag } from "./PreviewCard";
import { PreviewRow, TitlePreview } from "./TitlePreview";

export function EpisodePreview({ poster }: { poster?: string }) {
  return (
    <TitlePreview
      cover="var(--demo-series)"
      poster={poster}
      title="Maxton Hall – The World Between Us"
      meta="Season 2 · 3 of 8 episodes"
      percent={37}
      resumeLabel="Continue from"
      resumeValue="Episode 3"
    >
      <PreviewRow done label="1. Devastated" />
      <PreviewRow done label="2. Wish to the Universe" />
      <PreviewRow
        done={false}
        label="3. Emotional Rollercoaster"
        trailing={<NextTag />}
      />
    </TitlePreview>
  );
}

function Count({ read }: { read: number }) {
  return (
    <span className="flex shrink-0 items-center gap-2">
      {/* The bar takes what the names leave of the card. */}
      <Bar
        percent={read}
        className="w-[clamp(2rem,calc(100cqw-264px),7.5rem)]"
      />
      <span className="w-[52px] text-right text-[12.5px] font-normal text-muted tabular-nums">
        {read}/100
      </span>
    </span>
  );
}

export function ChapterPreview({ poster }: { poster?: string }) {
  return (
    <TitlePreview
      cover="var(--demo-reader)"
      poster={poster}
      title="Omniscient Reader"
      meta="Manhwa · 224 of 319 chapters"
      percent={70}
      resumeLabel="Continue reading from"
      resumeValue="Chapter 225"
    >
      <PreviewRow
        done
        label="Chapters 101–200"
        trailing={<Count read={100} />}
      />
      <PreviewRow
        done={false}
        label="Chapters 201–300"
        trailing={<Count read={24} />}
      />
    </TitlePreview>
  );
}
