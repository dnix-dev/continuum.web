// The sample content of the three cards. It is written here on purpose; only the
// cover art comes from outside, and nothing is read from a library.
import type { SampleReader, SampleSeries } from "@/lib/landingData";
import { typeLabel } from "@/lib/mediaTypes";
import { Bar, NextTag } from "./PreviewCard";
import { PreviewRow, TitlePreview } from "./TitlePreview";

export function EpisodePreview({
  poster,
  series,
}: {
  poster?: string;
  /** A real series from this week's list; the written one if none came. */
  series?: SampleSeries;
}) {
  if (series) {
    return (
      <TitlePreview
        cover="var(--demo-series)"
        poster={series.poster}
        title={series.title}
        meta={`Season ${series.season} · ${series.next} of ${series.total} episodes`}
        percent={Math.floor((series.next / series.total) * 100)}
        resumeLabel="Continue from"
        resumeValue={`S${series.season} · E${series.next}${series.nextName ? ` ${series.nextName}` : ""}`}
      >
        {series.rows.map((row) => (
          <PreviewRow
            key={row.label}
            done={row.done}
            label={row.label}
            trailing={row.done ? undefined : <NextTag />}
          />
        ))}
      </TitlePreview>
    );
  }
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

export function ChapterPreview({
  poster,
  reader,
}: {
  poster?: string;
  /** A real comic from this week's list; the written one if none came. */
  reader?: SampleReader;
}) {
  if (reader) {
    // The range holding the next chapter, with the one before it if any.
    const start = Math.floor(reader.done / 100) * 100;
    const rows =
      start > 0
        ? [
            { from: start - 99, to: start, read: 100 },
            { from: start + 1, to: start + 100, read: reader.done - start },
          ]
        : [
            { from: 1, to: 100, read: reader.done },
            { from: 101, to: 200, read: 0 },
          ];
    return (
      <TitlePreview
        cover="var(--demo-reader)"
        poster={reader.poster}
        title={reader.title}
        meta={`${typeLabel(reader.type)} · ${reader.done} of ${reader.total} chapters`}
        percent={Math.floor((reader.done / reader.total) * 100)}
        resumeLabel="Continue reading from"
        resumeValue={`Chapter ${reader.done + 1}`}
      >
        {rows.map((row) => (
          <PreviewRow
            key={row.from}
            done={row.read >= 100}
            label={`Chapters ${row.from}–${row.to}`}
            trailing={<Count read={row.read} />}
          />
        ))}
      </TitlePreview>
    );
  }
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
