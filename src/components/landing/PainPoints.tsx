import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type {
  SampleCovers,
  SampleFilm,
  SampleReader,
  SampleSeries,
} from "@/lib/landingData";
import { CuteBook } from "./CuteBook";
import { CuteClapper } from "./CuteClapper";
import { CuteTv } from "./CuteTv";
import { LibraryPreview } from "./LibraryPreview";
import { ChapterPreview, EpisodePreview } from "./PainPreviews";
import { Reveal } from "./Reveal";

const pains = (
  covers: SampleCovers,
  series?: SampleSeries,
  films?: SampleFilm[],
  reader?: SampleReader,
) => [
  {
    question: "“What episode was I on?”",
    text: "You started that series months ago. Don’t hunt for a scene you recognise. Check the last one you watched.",
    benefit: `Jump straight to Episode ${series?.next ?? 3}`,
    icon: <CuteTv />,
    preview: <EpisodePreview poster={covers.series} series={series} />,
  },
  {
    question: "“Which chapter did I stop at?”",
    text: "Long manga and manhwa blur together. Keep your place by chapter and skip the rereading.",
    benefit: `Pick up at Chapter ${reader ? reader.done + 1 : 225}`,
    icon: <CuteBook />,
    preview: <ChapterPreview poster={covers.reader} reader={reader} />,
  },
  {
    question: "“What was that movie called?”",
    text: "You finished it long ago and can’t remember the name. Your watched list still has it.",
    benefit: "Search everything you’ve watched",
    icon: <CuteClapper />,
    preview: <LibraryPreview posters={covers.films} films={films} />,
  },
];

/** Each frustration beside the screen that answers it, sides alternating. */
export function PainPoints({
  covers,
  series,
  films,
  reader,
}: {
  covers: SampleCovers;
  series?: SampleSeries;
  films?: SampleFilm[];
  reader?: SampleReader;
}) {
  return (
    // Its own full-width section, on the plain page colour.
    <section
      aria-labelledby="pain-points"
      // The same side space and width as the sections below it.
      className="overflow-x-clip px-4 pt-11 pb-12 min-[720px]:pt-[72px] min-[720px]:pb-20 lg:px-8 xl:px-16 2xl:px-24"
    >
      <div className="mx-auto mb-9 max-w-[620px] text-center min-[720px]:mb-16">
        <p className="inline-flex h-[30px] items-center gap-2 rounded-full bg-(--soft) px-3.5 text-[12.5px] font-bold tracking-[0.04em] text-(--accent-strong) uppercase shadow-[inset_0_0_0_1px_var(--bord)]">
          <span
            aria-hidden="true"
            className="size-[7px] rounded-full bg-accent"
          />
          Sound familiar?
        </p>
        <h2
          id="pain-points"
          className="mt-4 mb-2.5 text-[23px] leading-[1.15] font-bold tracking-[-0.02em] text-balance min-[720px]:text-[26px] min-[1100px]:text-[30px]"
        >
          Never lose your place again
        </h2>
        <p className="text-[15.5px] leading-[1.55] text-secondary min-[720px]:text-[17px]">
          Track your favourite shows, manga and movies, all in one place.
        </p>
      </div>

      <ul className="mx-auto flex max-w-[1160px] flex-col gap-[52px] min-[720px]:gap-[84px]">
        {pains(covers, series, films, reader).map(
          ({ question, text, benefit, icon, preview }, index) => {
            const mirrored = index % 2 === 1;
            return (
              <Reveal
                key={question}
                className={cn(
                  "grid items-center gap-[22px] min-[720px]:gap-x-12 min-[1100px]:gap-x-[72px]",
                  // The words keep 240px on a narrow tablet; the card gives way.
                  mirrored
                    ? "min-[720px]:grid-cols-[minmax(0,460px)_minmax(240px,1fr)] min-[1100px]:grid-cols-[540px_1fr]"
                    : "min-[720px]:grid-cols-[minmax(240px,1fr)_minmax(0,460px)] min-[1100px]:grid-cols-[1fr_540px]",
                )}
              >
                {/* The words come first in the page, whichever side they sit. */}
                <div
                  className={cn(
                    "max-w-[400px] max-[719.98px]:mx-auto max-[719.98px]:text-center",
                    mirrored &&
                      "min-[720px]:order-2 min-[720px]:justify-self-end",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="mb-3.5 flex size-[64px] items-center justify-center rounded-[18px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] max-[719.98px]:mx-auto min-[720px]:mb-[18px] min-[720px]:size-[76px] min-[720px]:rounded-[22px] [&_svg]:size-10 min-[720px]:[&_svg]:size-12"
                  >
                    {icon}
                  </span>
                  <h3 className="text-[20px] leading-[1.15] font-bold tracking-[-0.02em] text-balance text-primary min-[720px]:text-[22px] min-[1100px]:text-[24px]">
                    {question}
                  </h3>
                  <p className="mt-3 text-[15.5px] leading-[1.6] text-secondary min-[720px]:text-[17px]">
                    {text}
                  </p>
                  <p className="mt-[18px] inline-flex min-h-9 items-center gap-2 rounded-md bg-(--soft) py-1 pr-3.5 pl-2 text-[14px] font-bold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]">
                    <span
                      aria-hidden="true"
                      className="flex size-[22px] shrink-0 items-center justify-center rounded-sm bg-surface text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-3.5"
                    >
                      <CheckIcon />
                    </span>
                    {benefit}
                  </p>
                </div>
                {preview}
              </Reveal>
            );
          },
        )}
      </ul>
    </section>
  );
}
