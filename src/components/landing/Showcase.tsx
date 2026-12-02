"use client";

import { useRef } from "react";
import type { TrendingTitle } from "@/lib/landingData";
import { cn } from "@/lib/cn";
import { ShowcaseSlide } from "./ShowcaseSlide";
import { SliderControls } from "./SliderControls";
import { useSlider } from "./useSlider";

const SWIPE_PX = 40;

/** Where a card sits relative to the one in front. */
function place(position: number, index: number, count: number) {
  const gap = (position - index + count) % count;
  if (gap === 0) return "front";
  if (gap === 1) return "next";
  if (gap === count - 1) return "previous";
  return "away";
}

// Where each card sits, measured from the front one: the front card leans a
// little clockwise; the left one is smaller and tucked behind it, leaning the
// other way; the right one is smaller still and leans clockwise. Only the front
// card is sharp; both the others are softened.
const PLACES = {
  front: "z-30 rotate-[3deg] scale-100 shadow-card",
  next: "z-20 translate-x-[53%] translate-y-[6%] rotate-[7deg] scale-[0.72] opacity-90 blur-[3px] shadow-md",
  previous:
    "z-20 -translate-x-[37%] -translate-y-[2%] -rotate-[6deg] scale-[0.66] opacity-90 blur-[3px] shadow-md",
  // Hidden once it has faded, so out-of-sight cards cost nothing to paint.
  away: "invisible z-10 scale-50 opacity-0",
};

export function Showcase({ titles }: { titles: TrendingTitle[] }) {
  const { index, paused, setPaused, setEngaged, still, goTo } = useSlider(
    titles.length,
  );
  const startX = useRef<number | null>(null);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Examples of tracked titles"
      className="min-w-0"
      onPointerEnter={(e) => e.pointerType === "mouse" && setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
    >
      {/* The size container: the cards and the controls under them all follow
          --deck-w, so a small deck gets a small, compact bottom part too. */}
      <div className="[container-type:inline-size] flex flex-col gap-1 [--deck-w:max(12rem,min(calc(54cqw-20px),28rem,calc((100svh-22rem)*0.8)))]">
        <ul
          aria-label="Slides"
          aria-live={paused || still ? "polite" : "off"}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") goTo(index + 1);
            if (e.key === "ArrowLeft") goTo(index - 1);
          }}
          tabIndex={0}
          // Swiping sideways moves the deck; up and down still scroll the page.
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            const moved =
              startX.current === null ? 0 : e.clientX - startX.current;
            startX.current = null;
            if (Math.abs(moved) > SWIPE_PX) goTo(index + (moved < 0 ? 1 : -1));
          }}
          className="relative grid touch-pan-y justify-items-center py-[clamp(1rem,calc(var(--deck-w)*0.1),2rem)] select-none"
        >
          {titles.map((item, position) => {
            const where = place(position, index, titles.length);
            return (
              <li
                key={item.id}
                aria-hidden={where !== "front"}
                aria-roledescription="slide"
                aria-label={`${position + 1} of ${titles.length}`}
                className={cn(
                  "relative col-start-1 row-start-1 aspect-4/5 w-(--deck-w) rounded-lg transition-[translate,rotate,scale,opacity,filter,box-shadow,visibility] duration-(--dur-deck) ease-(--ease-deck) will-change-[translate,rotate,scale,opacity,filter] [backface-visibility:hidden]",
                  PLACES[where],
                  where === "away" && "pointer-events-none",
                )}
              >
                {/* A frosted rim round the card, as if it were glass. */}
                <span
                  aria-hidden="true"
                  className="absolute -inset-2 -z-10 rounded-[calc(var(--radius-lg)+8px)] border border-(--poster-rim-line) bg-(--poster-rim) shadow-[0_0_28px_var(--poster-rim-glow)]"
                />
                <ShowcaseSlide
                  item={item}
                  index={position}
                  front={where === "front"}
                />
                {where !== "front" && where !== "away" && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={() => goTo(position)}
                    className="absolute inset-0 rounded-lg"
                  />
                )}
              </li>
            );
          })}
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
      </div>
    </section>
  );
}
