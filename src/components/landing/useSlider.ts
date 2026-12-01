import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const INTERVAL_MS = 4000;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
// A finger can't hover to hold a slide, so nothing moves by itself there.
const TOUCH_QUERY = "(hover: none)";
// Either one keeps the slider still.
const STILL_QUERIES = [REDUCED_QUERY, TOUCH_QUERY];

function subscribe(onChange: () => void) {
  const queries = STILL_QUERIES.map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () =>
    queries.forEach((query) => query.removeEventListener("change", onChange));
}

/**
 * A scroll-snap slider: swiping is native, and it advances on its own unless
 * paused, in use, on a touch screen, or the device asks for reduced motion.
 */
export function useSlider(count: number) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
  const still = useSyncExternalStore(
    subscribe,
    () => STILL_QUERIES.some((query) => window.matchMedia(query).matches),
    () => false,
  );

  // One slide's width: narrower than the track on phones.
  const step = (track: HTMLUListElement) =>
    (track.firstElementChild as HTMLElement | null)?.offsetWidth ||
    track.clientWidth;

  const goTo = (next: number) => {
    const track = trackRef.current;
    track?.scrollTo({
      left: next * step(track),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  // The scroll position is the source of truth, so swipes update the dots.
  const onScroll = () => {
    const track = trackRef.current;
    if (track) setIndex(Math.round(track.scrollLeft / step(track)));
  };

  const playing = !paused && !engaged && !still;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const track = trackRef.current;
      track?.scrollTo({
        left: ((index + 1) % count) * step(track),
        behavior: "smooth",
      });
    }, INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [playing, index, count]);

  return {
    trackRef,
    index,
    paused,
    setPaused,
    setEngaged,
    /** Never moves by itself here, so there is nothing to pause. */
    still,
    goTo,
    onScroll,
  };
}
