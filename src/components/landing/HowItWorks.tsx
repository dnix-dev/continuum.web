import {
  ArrowRightIcon,
  CheckAllIcon,
  PlusIcon,
  SearchIcon,
  SparkleIcon,
} from "@/components/ui/icons";
import { Eyebrow } from "./Eyebrow";
import { StepCard } from "./StepCard";

const STEPS = [
  {
    icon: <SearchIcon />,
    title: "Search a title",
    text: "Find the series, movie, anime, comic or novel you want to keep track of.",
  },
  {
    icon: <PlusIcon />,
    title: "Add it",
    text: "Its episodes, chapters or releases are listed for you, in order.",
  },
  {
    icon: <CheckAllIcon />,
    title: "Tick off what you've finished",
    text: "Next time, your place is right there.",
  },
];

/** Three steps in order, with an arrow from each to the next. */
export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works"
      className="mx-auto w-full max-w-[1160px]"
    >
      <div className="text-center">
        <Eyebrow icon={<SparkleIcon />}>Three quick steps</Eyebrow>
        <h2
          id="how-it-works"
          className="mt-4 mb-8 text-[26px] leading-tight font-bold tracking-[-0.02em] min-[720px]:text-[30px] min-[1100px]:text-[34px]"
        >
          How it works
        </h2>
      </div>
      <ol className="grid gap-7 min-[720px]:grid-cols-3 min-[720px]:gap-5 min-[1100px]:gap-7">
        {STEPS.map((step, index) => {
          const last = index === STEPS.length - 1;
          return (
            <li key={step.title} className="relative">
              <StepCard number={index + 1} last={last} {...step} />
              {!last && (
                // In the gap: under the icon on a phone, beside it otherwise.
                <span
                  aria-hidden="true"
                  className="absolute top-full left-[33px] flex h-7 w-[18px] items-center justify-center text-[color-mix(in_srgb,var(--accent)_38%,var(--surface))] min-[720px]:top-11 min-[720px]:left-full min-[720px]:h-[18px] min-[720px]:w-5 min-[1100px]:top-12 min-[1100px]:w-7 [&_svg]:size-[18px] max-[719px]:[&_svg]:rotate-90"
                >
                  <ArrowRightIcon />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
