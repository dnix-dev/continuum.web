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
  front:
    "z-30 rotate-[3deg] scale-100 shadow-card max-sm:rotate-0 max-sm:rounded-[22px] max-sm:shadow-(--hero-card-shadow)",
  // On a phone the two behind are level with it and run off the screen.
  next: "z-20 translate-x-[53%] translate-y-[6%] rotate-[7deg] scale-[0.72] opacity-90 blur-[3px] shadow-md max-sm:h-[210px] max-sm:w-[140px] max-sm:translate-x-[50vw] max-sm:translate-y-0 max-sm:rotate-[5deg] max-sm:scale-100 max-sm:opacity-85 max-sm:blur-[1.5px]",
  previous:
    "z-20 -translate-x-[37%] -translate-y-[2%] -rotate-[6deg] scale-[0.66] opacity-90 blur-[3px] shadow-md max-sm:h-[210px] max-sm:w-[140px] max-sm:-translate-x-[50vw] max-sm:translate-y-0 max-sm:-rotate-[5deg] max-sm:scale-100 max-sm:opacity-85 max-sm:blur-[1.5px]",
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
      // A tap focuses the deck too; only the keyboard holds it still.
      onFocus={(e) => e.target.matches(":focus-visible") && setEngaged(true)}
      onBlur={() => setEngaged(false)}
    >
      {/* The size container: the cards and the controls under them all follow
          --deck-w, so a small deck gets a small, compact bottom part too. */}
      <div className="[container-type:inline-size] flex flex-col gap-3 [--deck-w:max(12rem,min(calc(60cqw-20px),30rem,calc((100svh-20rem)*0.8)))] max-sm:gap-2.5 max-sm:pb-3.5 [@media(min-width:1280px)_and_(max-width:1280px)]:[--deck-w:max(12rem,min(calc(48cqw-20px),17rem,calc((100svh-20rem)*0.8)))] [@media(width<1280px)]:[--deck-w:max(12rem,min(calc(52cqw-20px),17rem,calc((100svh-20rem)*0.8)))]">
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
          className="relative grid touch-pan-y justify-items-start py-[clamp(1rem,calc(var(--deck-w)*0.1),2rem)] select-none max-xl:pl-[calc(var(--deck-w)*0.3)] max-lg:justify-items-center max-lg:pl-0 max-sm:py-2 xl:justify-items-center xl:pr-[calc(var(--deck-w)*0.2)]"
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
                  "relative col-start-1 row-start-1 aspect-4/5 w-(--deck-w) rounded-lg transition-[translate,rotate,scale,opacity,filter,box-shadow,visibility] duration-(--dur-deck) ease-(--ease-deck) will-change-[translate,rotate,scale,opacity,filter] [backface-visibility:hidden] motion-reduce:transition-none",
                  "max-sm:aspect-auto max-sm:h-[282px] max-sm:w-[196px] max-sm:self-center",
                  // The cards are only to look at: no clicking or dragging them.
                  "pointer-events-none [-webkit-user-drag:none]",
                  PLACES[where],
                )}
              >
                {/* A frosted rim round the card, as if it were glass. */}
                <span
                  aria-hidden="true"
                  className="absolute -inset-2 -z-10 rounded-[calc(var(--radius-lg)+8px)] border border-(--poster-rim-line) bg-(--poster-rim) shadow-[0_0_28px_var(--poster-rim-glow)] max-sm:hidden"
                />
                <ShowcaseSlide
                  item={item}
                  index={position}
                  front={where === "front"}
                />
              </li>
            );
          })}
        </ul>
        <div className="flex w-(--deck-w) flex-col items-center gap-3 max-xl:ml-[calc(var(--deck-w)*0.3)] max-lg:mx-auto max-sm:w-full max-sm:flex-row max-sm:justify-center max-sm:gap-2.5 xl:w-full xl:pr-[calc(var(--deck-w)*0.2)]">
          <p className="text-center text-caption whitespace-nowrap text-secondary max-lg:text-center max-sm:order-2 max-sm:flex max-sm:h-7 max-sm:items-center max-sm:rounded-full max-sm:bg-(--tile-glass) max-sm:px-3 max-sm:text-[12px] max-sm:text-muted max-sm:shadow-[0_0_0_1px_var(--border)] xl:text-center">
            <span className="max-sm:hidden">These statuses are examples.</span>
            <span className="sm:hidden">Example statuses</span>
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
      </div>
    </section>
  );
}
