import { useEffect, useState, useSyncExternalStore } from "react";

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
 * A deck of cards, one in front. It advances on its own unless paused, in use,
 * on a touch screen, or the device asks for reduced motion.
 */
export function useSlider(count: number) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const still = useSyncExternalStore(
    subscribe,
    () => STILL_QUERIES.some((query) => window.matchMedia(query).matches),
    () => false,
  );

  const goTo = (next: number) => setIndex(((next % count) + count) % count);

  const playing = !paused && !engaged && !still && count > 1;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => setIndex((now) => (now + 1) % count),
      INTERVAL_MS,
    );
    return () => clearTimeout(timer);
  }, [playing, index, count]);

  return {
    index,
    paused,
    setPaused,
    setEngaged,
    /** Never moves by itself here, so there is nothing to pause. */
    still,
    goTo,
  };
}
