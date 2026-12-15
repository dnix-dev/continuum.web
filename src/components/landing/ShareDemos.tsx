// The two little screens of "Organise and share". Their words are written
// here: they are pictures, and only the titles and cover art come from the
// week's lists (a written example stands in when none could be fetched).
// They are static: nothing in them can be focused or used.
import type { ReactNode } from "react";
import {
  CheckIcon,
  ClockIcon,
  CopyIcon,
  DoneIcon,
  DownloadIcon,
  GlobeIcon,
  HeartIcon,
  LinkIcon,
  PlayIcon,
  RefreshIcon,
} from "@/components/ui/icons";
import type { SampleCollection, TrendingTitle } from "@/lib/landingData";
import { compactCount } from "@/lib/hearts";
import { typeLabel } from "@/lib/mediaTypes";
import { cn } from "@/lib/cn";
import { Cover } from "./PreviewCard";

/** The tinted panel inside a card, read out as one picture. */
function Panel({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex flex-1 flex-col gap-3.5 rounded-[16px] bg-hover p-4 select-none @max-[480px]:p-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

const ROW =
  "flex items-center gap-3 rounded-md bg-surface px-3 py-2.5 shadow-[0_0_0_1px_var(--border)]";

// Written when no film series could be fetched.
const WRITTEN: SampleCollection = {
  name: "The Dark Knight Collection",
  parts: [
    { title: "Batman Begins", year: 2005, poster: "" },
    { title: "The Dark Knight", year: 2008, poster: "" },
    { title: "The Dark Knight Rises", year: 2012, poster: "" },
  ],
};

// How many films of the sample are already watched.
const WATCHED = 2;

type State = "done" | "next" | "later";

/** The film's place in the list, from how many came before the next one. */
function stateOf(index: number, seen: number): State {
  return index < seen ? "done" : index === seen ? "next" : "later";
}

function Node({ state, number }: { state: State; number: number }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-10 flex size-6 items-center justify-center rounded-full text-[12px] font-bold tabular-nums",
        state === "done" &&
          "bg-accent text-on-accent [&_svg]:size-[13px] [&_svg]:stroke-[2.6]",
        state === "next" &&
          "bg-surface text-accent shadow-[inset_0_0_0_2px_var(--accent)]",
        state === "later" &&
          "bg-surface text-muted shadow-[inset_0_0_0_1.5px_var(--border)]",
      )}
    >
      {state === "done" ? <CheckIcon /> : number}
    </span>
  );
}

function Status({ state }: { state: State }) {
  if (state === "done") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-(--accent-strong) [&_svg]:size-4 [&_svg]:stroke-[2.4]">
        <DoneIcon />
        <span className="@max-[480px]:sr-only">Done</span>
      </span>
    );
  }
  if (state === "next") {
    return (
      <span className="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full bg-accent pr-3 pl-2.5 text-[12.5px] font-semibold text-on-accent shadow-[0_6px_14px_-4px_var(--glow)] [&_svg]:size-3 [&_svg]:fill-current">
        <PlayIcon />
        Up next
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-muted [&_svg]:size-4">
      <ClockIcon />
      <span className="@max-[480px]:sr-only">Not started</span>
    </span>
  );
}

export function CollectionDemo({
  collection,
}: {
  collection?: SampleCollection;
}) {
  const set = collection ?? WRITTEN;
  const total = set.parts.length;
  // Leave at least one to come, so there is always a next film.
  const seen = Math.min(WATCHED, total - 1);
  const states = set.parts.map((_, index) => stateOf(index, seen));
  return (
    <Panel
      label={`Example: ${set.name}, ${seen} of ${total} films watched, in release order. The next one is ${set.parts[seen].title}.`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="min-w-0 text-[15px] font-bold text-primary">
          {set.name}
        </span>
        <span className="inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full bg-(--soft) px-2.5 text-[12px] font-semibold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-[13px] [&_svg]:stroke-[2.4]">
          <CheckIcon />
          {seen} of {total} watched
        </span>
      </div>

      <div
        aria-hidden="true"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
        className="grid gap-1"
      >
        {states.map((state, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 rounded-full",
              state === "done" && "bg-accent",
              state === "next" && "bg-(--bord)",
              state === "later" && "bg-selected",
            )}
          />
        ))}
      </div>

      <ol className="flex flex-col gap-2">
        {set.parts.map((part, index) => {
          const state = states[index];
          return (
            <li
              key={part.title}
              className="relative grid grid-cols-[24px_minmax(0,1fr)] items-center gap-3"
            >
              {/* The rail: the half above this node, then the half below it. */}
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-[-8px] left-[11px] h-[calc(50%+8px)] w-0.5",
                    states[index - 1] === "done" ? "bg-accent" : "bg-selected",
                  )}
                />
              )}
              {index < total - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1/2 bottom-0 left-[11px] w-0.5",
                    state === "done" ? "bg-accent" : "bg-selected",
                  )}
                />
              )}
              <Node state={state} number={index + 1} />
              <div
                className={cn(
                  ROW,
                  state === "next" &&
                    "shadow-[0_0_0_2px_var(--accent),0_8px_20px_-10px_var(--glow)]",
                  state === "later" && "bg-surface/60",
                )}
              >
                <Cover
                  src={part.poster || undefined}
                  colour={`var(--demo-film-${(index % 3) + 1})`}
                  className={cn(
                    "h-[58px] w-10 rounded-sm @max-[480px]:h-[52px] @max-[480px]:w-9",
                    state === "later" && "opacity-55",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-[14.5px] leading-snug font-semibold @max-[480px]:whitespace-normal",
                      state === "later" ? "text-secondary" : "text-primary",
                    )}
                  >
                    {part.title}
                  </span>
                  <span className="block text-[12.5px] text-muted">
                    {part.year
                      ? `Film ${index + 1} · ${part.year}`
                      : `Film ${index + 1}`}
                  </span>
                </span>
                <Status state={state} />
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

/** Up to `count` titles, as many different types as there are. */
function differentTypes(titles: TrendingTitle[], count: number) {
  const seen = new Set<string>();
  const picked = titles.filter((title) => {
    if (seen.has(title.type)) return false;
    seen.add(title.type);
    return true;
  });
  const rest = titles.filter((title) => !picked.includes(title));
  return [...picked, ...rest].slice(0, count);
}

const WRITTEN_PICKS = ["Inception", "Breaking Bad", "Attack on Titan"];

// The made-up numbers and people of the sample group.
const STATS = [
  {
    icon: <DownloadIcon />,
    n: 48,
    label: "Imported",
    chip: "bg-(--soft) text-(--accent-strong)",
  },
  {
    icon: <RefreshIcon />,
    n: 31,
    label: "Following",
    chip: "bg-(--follow-bg) text-(--follow-text)",
  },
  {
    icon: <HeartIcon />,
    n: 1240,
    label: "Likes",
    chip: "bg-(--heart-bg) text-(--heart-text)",
  },
];

export function GroupDemo({ titles }: { titles: TrendingTitle[] }) {
  // Three of the slider's titles, each of a different type, as covers in a
  // stack. Another type is skipped over, and only if too few types are there
  // does a repeat fill the gap.
  const picks = differentTypes(titles, 3);
  const names = picks.length
    ? picks.map((title) => title.title)
    : WRITTEN_PICKS;
  return (
    <Panel
      label={`Example: a group called Weekend picks with ${names.join(", ")}, shared by a link. It has been imported 48 times, 31 people follow it and it has 1,240 likes.`}
    >
      <div className={cn(ROW, "gap-3.5 p-3")}>
        <span className="relative flex h-16 w-[84px] shrink-0 items-center justify-center rounded-md bg-(--soft) shadow-[inset_0_0_0_1px_var(--bord)]">
          {[0, 1, 2].map((index) => (
            <Cover
              key={index}
              src={picks[index]?.posterUrl}
              colour={`var(--demo-film-${index + 1})`}
              className={cn(
                "h-11 w-[30px] rounded-[6px]",
                index === 0 && "-mr-3 -rotate-[9deg]",
                index === 1 && "relative z-10",
                index === 2 && "-ml-3 rotate-[9deg]",
              )}
            />
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] font-bold text-primary">
            Weekend picks
          </span>
          <span className="block truncate text-[12.5px] text-muted">
            {names.join(" · ")}
          </span>
        </span>
        <span className="inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full bg-hover px-2.5 text-[12px] font-semibold text-secondary @max-[480px]:hidden [&_svg]:size-3.5">
          <GlobeIcon />
          Anyone with the link
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-md bg-(--soft) py-2 pr-2 pl-2.5 shadow-[inset_0_0_0_1px_var(--bord)]">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface text-accent [&_svg]:size-[18px]">
          <LinkIcon />
        </span>
        <span className="min-w-0 flex-1 basis-40">
          <span className="block text-[10.5px] font-bold tracking-[0.08em] text-(--accent-strong) uppercase">
            Share link
          </span>
          <span className="block truncate text-[14px] leading-tight font-semibold text-primary">
            continuum/share/weekend-picks
          </span>
        </span>
        <span className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-accent px-3.5 text-[13px] font-semibold text-on-accent shadow-[0_6px_14px_-4px_var(--glow)] @max-[480px]:h-11 @max-[480px]:w-full [&_svg]:size-4">
          <CopyIcon />
          Copy link
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {STATS.map((stat) => (
          <span
            key={stat.label}
            className="flex items-center gap-2.5 rounded-md bg-surface px-3 py-2.5 shadow-[0_0_0_1px_var(--border)] @max-[480px]:flex-col @max-[480px]:items-start @max-[480px]:gap-2"
          >
            <span
              className={cn(
                "flex size-[30px] shrink-0 items-center justify-center rounded-[9px] [&_svg]:size-4",
                stat.chip,
              )}
            >
              {stat.icon}
            </span>
            <span className="min-w-0">
              <span className="block text-[19px] leading-none font-bold text-primary tabular-nums">
                {compactCount(stat.n)}
              </span>
              <span className="mt-1 block text-[12px] text-muted">
                {stat.label}
              </span>
            </span>
          </span>
        ))}
      </div>

      {picks.length > 0 && (
        <ul className="flex flex-col gap-2">
          {picks.slice(0, 2).map((pick) => (
            <li key={pick.id} className={ROW}>
              <Cover
                src={pick.posterUrl}
                colour="var(--demo-film-1)"
                className="h-[46px] w-[34px] rounded-sm"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-primary">
                  {pick.title}
                </span>
                <span className="block text-[12.5px] text-muted">
                  {pick.year
                    ? `${typeLabel(pick.type)} · ${pick.year}`
                    : typeLabel(pick.type)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
