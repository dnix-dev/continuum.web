import { LayersIcon, ShareIcon } from "@/components/ui/icons";
import type { SampleCollection, TrendingTitle } from "@/lib/landingData";
import { Eyebrow } from "./Eyebrow";
import { Reveal } from "./Reveal";
import { CollectionDemo, GroupDemo } from "./ShareDemos";

const cards = (collection?: SampleCollection, titles: TrendingTitle[] = []) => [
  {
    icon: <LayersIcon />,
    motion: "icon-layers",
    title: "Keep a whole saga together",
    text: "Put a film series in one collection, in release order. Mark each one as you go and always know which comes next.",
    demo: <CollectionDemo collection={collection} />,
  },
  {
    icon: <ShareIcon />,
    motion: "icon-share",
    title: "Make a list and share it",
    text: "Group any titles you like, then share the list with a link. Friends can copy it to their own library, and keep getting your updates.",
    demo: <GroupDemo titles={titles} />,
  },
];

/** Collections and groups: keeping titles together, and sharing them. */
export function OrganiseShare({
  collection,
  titles,
}: {
  collection?: SampleCollection;
  titles: TrendingTitle[];
}) {
  return (
    <section
      aria-labelledby="organise-share"
      className="@container mx-auto w-full max-w-[1160px]"
    >
      <div className="text-center">
        <Eyebrow icon={<LayersIcon />}>Collections and groups</Eyebrow>
        <h2
          id="organise-share"
          className="mt-4 mb-2.5 text-[26px] leading-tight font-bold tracking-[-0.02em] text-balance @min-[861px]:text-[30px]"
        >
          Organise it your way, then share it
        </h2>
        <p className="mx-auto max-w-[520px] text-[15.5px] leading-[1.6] text-secondary">
          Keep related titles together, and pass your favourite lists to friends
          with one link.
        </p>
      </div>

      <ul className="mt-9 grid grid-cols-1 gap-6 @min-[861px]:grid-cols-2">
        {cards(collection, titles).map(
          ({ icon, motion, title, text, demo }, index) => (
            <Reveal
              key={title}
              delay={index * 120}
              className="flex min-w-0 flex-col gap-5 rounded-lg bg-surface p-7 shadow-[0_0_0_1px_var(--border),var(--shadow-info)] @max-[480px]:gap-4 @max-[480px]:p-5"
            >
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className={`flex size-12 shrink-0 items-center justify-center rounded-md bg-(--soft) text-accent ${motion} shadow-[inset_0_0_0_1px_var(--bord)] @max-[480px]:size-11 [&_svg]:size-6`}
                >
                  {icon}
                </span>
                <h3 className="min-w-0 text-[19px] leading-snug font-bold text-balance">
                  {title}
                </h3>
              </div>
              <p className="max-w-[46ch] text-[15px] leading-[1.65] text-secondary">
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
