import { useEffect, useState } from "react";
import { DEMO_HOURS } from "@/lib/demo";

const HOUR_MS = 3_600_000;

/**
 * How long a demo made at `startedAt` has left, in ms, checked every minute.
 * `undefined` when that isn't known.
 */
export function useDemoTimeLeft(startedAt: number | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  if (startedAt === undefined) return undefined;
  return startedAt + DEMO_HOURS * HOUR_MS - now;
}
