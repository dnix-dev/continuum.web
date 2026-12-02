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
    still,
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
          // The padding holds each card's small shadow; a larger one is cut off
          // by the slider's edges.
          <li
            key={item.id}
            // On phones the next one shows at the edge, to say there's more.
            className="w-[86%] shrink-0 snap-start p-1 pb-3 sm:w-full sm:snap-center"
          >
            <ShowcaseSlide item={item} index={position} />
          </li>
        ))}
      </ul>
      <p className="text-center text-caption text-secondary">
        These statuses are examples.
      </p>
      <SliderControls
        labels={titles.map((item) => item.title)}
        index={index}
        paused={paused}
        canPlay={!still}
        onSelect={goTo}
        onTogglePaused={() => setPaused((value) => !value)}
      />
    </section>
  );
}
