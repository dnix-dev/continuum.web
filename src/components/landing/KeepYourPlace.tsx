import { ShieldCheckIcon } from "@/components/ui/icons";
import { CuteDownload } from "./CuteDownload";
import { CuteTvOff } from "./CuteTvOff";
import { Eyebrow } from "./Eyebrow";
import { Reveal } from "./Reveal";
import type {
  SampleCovers,
  SampleReader,
  SampleSeries,
} from "@/lib/landingData";
import { DownloadsDemo, RemovedDemo } from "./PlaceDemos";

const reasons = (
  covers: SampleCovers,
  removed?: SampleSeries,
  reader?: SampleReader,
) => [
  {
    icon: <CuteTvOff />,
    title: "Removed from your streaming service?",
    text: "You were halfway through, and months later it's gone from the platform. Your progress is saved here, not there, so when you find it again you know where to pick up.",
    demo: <RemovedDemo poster={covers.removed} series={removed} />,
  },
  {
    icon: <CuteDownload />,
    title: "Watching or reading downloads?",
    text: "Saved files don't always remember where you stopped. Tick off each episode or chapter and you'll always know the last one you finished.",
    demo: <DownloadsDemo reader={reader} />,
  },
];

/** Why keep your place here rather than where you watch or read. */
export function KeepYourPlace({
  covers,
  removed,
  reader,
}: {
  covers: SampleCovers;
  removed?: SampleSeries;
  reader?: SampleReader;
}) {
  return (
    <section
      aria-labelledby="keep-your-place"
      className="mx-auto w-full max-w-[1160px]"
    >
      <div className="text-center">
        <Eyebrow icon={<ShieldCheckIcon />}>
          Progress that never gets lost
        </Eyebrow>
        <h2
          id="keep-your-place"
          className="mt-4 mb-2.5 text-[23px] leading-tight font-bold tracking-[-0.02em] text-balance min-[720px]:text-[26px] min-[1100px]:text-[30px]"
        >
          Your place stays with you
        </h2>
        <p className="mx-auto max-w-[520px] text-[15.5px] leading-[1.6] text-secondary">
          Streaming catalogs change and downloads forget. Continuum remembers
          exactly where you stopped.
        </p>
      </div>

      <ul className="mt-9 grid gap-5 min-[720px]:grid-cols-2">
        {reasons(covers, removed, reader).map(
          ({ icon, title, text, demo }, index) => (
            <Reveal
              key={title}
              delay={index * 120}
              className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-5 shadow-(--shadow-info) min-[720px]:p-7"
            >
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-8"
                >
                  {icon}
                </span>
                <h3 className="min-w-0 text-[19px] leading-snug font-bold text-balance">
                  {title}
                </h3>
              </div>
              <p className="mt-4 mb-[22px] text-[15px] leading-[1.65] text-secondary">
                {text}
              </p>
              {demo}
            </Reveal>
          ),
        )}
      </ul>
    </section>
  );
}
