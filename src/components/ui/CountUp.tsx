"use client";

import { useEffect, useState } from "react";
import { compactCount } from "@/lib/hearts";

/** When each counter began, so reopening a popup carries on rather than replays. */
const started = new Map<string, number>();

/** Leaving the page: its numbers count up again next time. */
export function resetCountUps(prefix: string) {
  for (const key of started.keys())
    if (key.startsWith(prefix)) started.delete(key);
}

/**
 * A number that counts up from 1 to its value, easing out so it settles
 * gently. Shown in the short form (1.2k). With an id it counts once while the
 * page stays open: shown again, it is already where it should be (or carries
 * on from where it would be). With reduced motion, or for 0 and 1, it is
 * simply the number.
 */
export function CountUp({
  value,
  id,
  duration = 1700,
}: {
  value: number;
  /** Counts up once per id until resetCountUps is called for it. */
  id?: string;
  duration?: number;
}) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (
      value <= 1 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const frame = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(frame);
    }
    const key = id === undefined ? undefined : `${id}|${value}`;
    const begin = (key && started.get(key)) || performance.now();
    if (key && !started.has(key)) started.set(key, begin);

    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - begin) / duration));
      // A gentle ease-out (sine): steady at first, a long soft landing.
      const eased = Math.sin((t * Math.PI) / 2);
      setShown(Math.max(1, Math.round(1 + (value - 1) * eased)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [value, id, duration]);

  return <>{compactCount(shown)}</>;
}
