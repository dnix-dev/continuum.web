"use client";

import type { TrendingTitle } from "@/lib/landingData";
import { ShowcaseSlide } from "./ShowcaseSlide";
import { SliderControls } from "./SliderControls";
import { useSlider } from "./useSlider";

export function Showcase({ titles }: { titles: TrendingTitle[] }) {
  const {
    trackRef,
    index,
    paused,
    setPaused,
    setEngaged,
    reducedMotion,
    goTo,
    onScroll,
  } = useSlider(titles.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Examples of tracked titles"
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
        {titles.map((item, position) => (
          // The padding leaves room for each card's shadow.
          <li key={item.id} className="w-full shrink-0 snap-center p-1 pb-4">
            <ShowcaseSlide item={item} index={position} />
          </li>
        ))}
      </ul>
      <p className="text-center text-caption text-muted">
        These statuses are examples.
      </p>
      <SliderControls
        labels={titles.map((item) => item.title)}
        index={index}
        paused={paused}
        canPlay={!reducedMotion}
        onSelect={goTo}
        onTogglePaused={() => setPaused((value) => !value)}
      />
    </section>
  );
}
