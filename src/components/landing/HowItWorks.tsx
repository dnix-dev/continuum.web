import { SectionHeading } from "./SectionHeading";
import { StepCard } from "./StepCard";

const STEPS = [
  {
    title: "Search a title",
    text: "Find the series, movie, anime, comic or novel you want to keep track of.",
  },
  {
    title: "Add it",
    text: "Its episodes, chapters or releases are listed for you, in order.",
  },
  {
    title: "Tick off what you've finished",
    text: "Next time, your place is right there.",
  },
];

/** Three steps in a row, joined by a dashed line that runs behind the cards. */
export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works"
      className="mx-auto w-full max-w-[1160px]"
    >
      <SectionHeading id="how-it-works">How it works</SectionHeading>
      <ol className="relative mt-10 grid gap-6 md:grid-cols-3">
        {/* From the middle of the first badge to the middle of the third; the
            cards sit over it, so it shows only in the gaps. Hidden when stacked. */}
        <span
          aria-hidden="true"
          className="absolute top-11 right-[calc((100%-3rem)/6)] left-[calc((100%-3rem)/6)] hidden border-t-2 border-dashed border-accent/40 md:block"
        />
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative">
            <StepCard number={index + 1} title={step.title} text={step.text} />
          </li>
        ))}
      </ol>
    </section>
  );
}
