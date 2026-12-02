import { useEffect } from "react";

const EDGE_PX = 28;
const OPEN_PX = 56;

/**
 * Calls `onSwipe` when a finger starts at the left edge of a phone screen and
 * moves mostly sideways to the right. Only touches count, and only when `on`.
 */
export function useEdgeSwipe(on: boolean, onSwipe: () => void) {
  useEffect(() => {
    if (!on) return;
    let start: { x: number; y: number } | null = null;

    const begin = (e: TouchEvent) => {
      const touch = e.touches[0];
      start =
        e.touches.length === 1 && touch.clientX <= EDGE_PX
          ? { x: touch.clientX, y: touch.clientY }
          : null;
    };
    const move = (e: TouchEvent) => {
      if (!start) return;
      const touch = e.touches[0];
      const across = touch.clientX - start.x;
      const down = Math.abs(touch.clientY - start.y);
      // Going up or down instead: it is a scroll, not this.
      if (down > across && down > 12) start = null;
      else if (across > OPEN_PX && across > down * 2) {
        start = null;
        onSwipe();
      }
    };
    const end = () => {
      start = null;
    };

    // Passive: nothing here blocks scrolling.
    document.addEventListener("touchstart", begin, { passive: true });
    document.addEventListener("touchmove", move, { passive: true });
    document.addEventListener("touchend", end, { passive: true });
    document.addEventListener("touchcancel", end, { passive: true });
    return () => {
      document.removeEventListener("touchstart", begin);
      document.removeEventListener("touchmove", move);
      document.removeEventListener("touchend", end);
      document.removeEventListener("touchcancel", end);
    };
  }, [on, onSwipe]);
}
