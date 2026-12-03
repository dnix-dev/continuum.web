import { useEffect, useRef } from "react";

/**
 * Calls `onDone` after `duration` ms of not being paused. Pausing keeps the
 * time left; a new `stamp` starts the whole time again.
 */
export function useCountdown(
  duration: number,
  paused: boolean,
  stamp: number,
  onDone: () => void,
) {
  const left = useRef(duration);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    left.current = duration;
  }, [duration, stamp]);
  useEffect(() => {
    if (paused || !Number.isFinite(duration)) return;
    const startedAt = performance.now();
    const timer = setTimeout(() => done.current(), left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(
        0,
        left.current - (performance.now() - startedAt),
      );
    };
  }, [paused, duration, stamp]);
}
