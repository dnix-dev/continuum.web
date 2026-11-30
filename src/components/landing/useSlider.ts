import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const INTERVAL_MS = 4000;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * A scroll-snap slider: swiping is native, and it advances on its own unless
 * paused, in use, or the device asks for reduced motion.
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

  const goTo = (next: number) => {
    const track = trackRef.current;
    track?.scrollTo({
      left: next * track.clientWidth,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  // The scroll position is the source of truth, so swipes update the dots.
  const onScroll = () => {
    const track = trackRef.current;
    if (track) setIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  const playing = !paused && !engaged && !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const track = trackRef.current;
      track?.scrollTo({
        left: ((index + 1) % count) * track.clientWidth,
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
    reducedMotion,
    goTo,
    onScroll,
  };
}
