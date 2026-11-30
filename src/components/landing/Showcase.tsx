"use client";

import { ShowcaseSlide } from "./ShowcaseSlide";
import { showcaseSamples } from "./showcaseSamples";
import { SliderControls } from "./SliderControls";
import { useSlider } from "./useSlider";

export function Showcase() {
  const {
    trackRef,
    index,
    paused,
    setPaused,
    setEngaged,
    reducedMotion,
    goTo,
    onScroll,
  } = useSlider(showcaseSamples.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sample series and movies"
      className="flex min-w-0 flex-col gap-1"
      onPointerEnter={(e) => e.pointerType === "mouse" && setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
    >
      <ul
        ref={trackRef}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="Slides"
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto rounded-lg"
      >
        {showcaseSamples.map((sample) => (
          // The padding leaves room for each card's shadow.
          <li key={sample.id} className="w-full shrink-0 snap-center p-1 pb-4">
            <ShowcaseSlide sample={sample} />
          </li>
        ))}
      </ul>
      <SliderControls
        labels={showcaseSamples.map((sample) => sample.title)}
        index={index}
        paused={paused}
        canPlay={!reducedMotion}
        onSelect={goTo}
        onTogglePaused={() => setPaused((value) => !value)}
      />
    </section>
  );
}
