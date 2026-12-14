"use client";

import { useEffect, useState } from "react";

/**
 * A button that is off for a few seconds after the server said to wait:
 * `left` counts down to 0 each second, and `start` sets it going.
 */
export function useCoolOff() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const tick = window.setTimeout(() => setLeft((now) => now - 1), 1000);
    return () => window.clearTimeout(tick);
  }, [left]);
  return { left, start: (seconds: number) => setLeft(Math.ceil(seconds)) };
}
