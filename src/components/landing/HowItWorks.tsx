const STEPS = [
  {
    title: "Search a title",
    text: "Find the TV series, movie, anime or manga you want to keep track of.",
  },
  {
    title: "Add it",
    text: "Its episodes, chapters or releases are listed for you, in order.",
  },
  {
    title: "Tick off what you've finished",
    text: "Next time, your place is right there. No more scrubbing.",
  },
];

/** A connected sequence: down the page on mobile, across it on desktop. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works">
      <h2
        id="how-it-works"
        className="text-large-title font-semibold lg:text-center"
      >
        How it works
      </h2>
      <ol className="mt-8 flex flex-col lg:mt-12 lg:grid lg:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="group relative flex gap-4 pb-8 last:pb-0 lg:flex-col lg:items-center lg:px-6 lg:pb-0 lg:text-center"
          >
            {/* Line to the next step. */}
            <span
              aria-hidden="true"
              className="absolute top-11 bottom-0 left-[1.3125rem] w-0.5 bg-selected group-last:hidden lg:top-[1.3125rem] lg:bottom-auto lg:left-[calc(50%+1.375rem)] lg:h-0.5 lg:w-[calc(100%-2.75rem)]"
            />
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-on-accent">
              {index + 1}
            </span>
            <div className="pt-2.5 lg:pt-0">
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1 max-w-xs text-secondary">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
