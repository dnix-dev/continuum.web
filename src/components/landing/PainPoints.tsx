import { cn } from "@/lib/cn";
import type { LandingData } from "@/lib/landingData";
import { ChapterPreview, EpisodePreview, MoviePreview } from "./PainPreviews";

const PAINS = [
  {
    question: "“What episode was I on?”",
    text: "You started that series months ago. Instead of scrubbing through episodes to find a scene you recognise, check the last one you watched.",
    preview: "episode",
  },
  {
    question: "“Which chapter did I stop at?”",
    text: "Long anime and manga blur together. Keep your place by episode or chapter, and skip the rereading and rewatching.",
    preview: "chapter",
  },
  {
    question: "“What was that movie called?”",
    text: "You finished it long ago and the title is gone. Your watched list still has it, so you don't have to dig for it.",
    preview: "movie",
  },
];

/** Each frustration beside the screen that answers it, sides alternating. */
export function PainPoints({ data }: { data: LandingData }) {
  const previews = {
    episode: <EpisodePreview {...data.episodes} />,
    chapter: <ChapterPreview posterUrl={data.chapterPosterUrl} />,
    movie: <MoviePreview movies={data.movies} />,
  };

  return (
    <section aria-labelledby="pain-points">
      <h2
        id="pain-points"
        className="text-large-title font-semibold text-balance lg:text-center"
      >
        Sound familiar?
      </h2>
      <ul className="mt-8 flex flex-col gap-16 lg:mt-12 lg:gap-24">
        {PAINS.map(({ question, text, preview }, index) => (
          <li
            key={question}
            className="grid items-center gap-5 lg:grid-cols-2 lg:gap-20"
          >
            <div className={cn(index % 2 === 1 && "lg:order-last")}>
              <h3 className="text-title font-semibold text-balance lg:text-large-title">
                {question}
              </h3>
              <p className="mt-3 max-w-md text-secondary">{text}</p>
            </div>
            <div
              aria-hidden="true"
              className="min-w-0 rounded-lg bg-surface px-5 py-4 shadow-md"
            >
              {previews[preview as keyof typeof previews]}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
