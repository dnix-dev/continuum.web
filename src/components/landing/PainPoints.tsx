import { BookIcon, ClapperIcon, TvIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { LandingData } from "@/lib/landingData";
import { SectionHeading } from "./SectionHeading";
import { ChapterPreview, EpisodePreview, MoviePreview } from "./PainPreviews";

const PAINS = [
  {
    question: "“What episode was I on?”",
    text: "You started that series months ago. Don't hunt for a scene you recognise. Check the last one you watched.",
    preview: "episode",
    icon: <TvIcon />,
  },
  {
    question: "“Which chapter did I stop at?”",
    text: "Long manga and manhwa blur together. Keep your place by chapter and skip the rereading.",
    preview: "chapter",
    icon: <BookIcon />,
  },
  {
    question: "“What was that movie called?”",
    text: "You finished it long ago and can't remember the name. Your watched list still has it.",
    preview: "movie",
    icon: <ClapperIcon />,
  },
];

/** Each frustration beside the screen that answers it, sides alternating. */
export function PainPoints({ data }: { data: LandingData }) {
  const previews = {
    episode: <EpisodePreview {...data.episodes} />,
    chapter: <ChapterPreview {...data.chapters} />,
    movie: <MoviePreview movies={data.movies} />,
  };

  return (
    // Its own full-width section, on the plain page colour.
    <section
      aria-labelledby="pain-points"
      className="px-4 pt-16 lg:px-8 lg:pt-24 xl:px-16 2xl:px-24"
    >
      <SectionHeading
        id="pain-points"
        subtitle="Track your favourite shows, manga and movies, all in one place."
      >
        Sound familiar?
      </SectionHeading>
      <ul className="mx-auto mt-10 flex max-w-[1160px] flex-col gap-14 lg:mt-16">
        {PAINS.map(({ question, text, preview, icon }, index) => {
          const mirrored = index % 2 === 1;
          return (
            <li
              key={question}
              className={cn(
                "grid items-center gap-5 md:gap-x-16",
                // Words 5 parts, example 7; mirrored rows swap sides.
                mirrored ? "md:grid-cols-[7fr_5fr]" : "md:grid-cols-[5fr_7fr]",
              )}
            >
              <div
                className={cn(
                  "flex items-start gap-4",
                  mirrored && "md:order-last",
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex size-[46px] shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent [&_svg]:size-6 [&_svg]:stroke-2"
                >
                  {icon}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[1.5rem] leading-tight font-bold text-balance">
                    {question}
                  </h3>
                  <p className="mt-2 max-w-md leading-[1.55] text-secondary">
                    {text}
                  </p>
                </div>
              </div>
              <div
                className={cn(
                  "flex min-w-0",
                  mirrored ? "md:justify-start" : "md:justify-end",
                )}
              >
                {previews[preview as keyof typeof previews]}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
