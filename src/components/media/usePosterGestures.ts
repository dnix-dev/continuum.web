import { useRef, useState, type TouchEvent } from "react";

const CLOSE_PX = 90;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const DOUBLE_TAP_MS = 300;
const TAP_SLOP_PX = 8;

type Touch1 = { x: number; y: number };
type Gesture =
  | { kind: "pinch"; dist: number; scale: number }
  | { kind: "one"; at: Touch1; pan: Touch1; moved: boolean }
  | null;

const distance = (a: React.Touch, b: React.Touch) =>
  Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/**
 * Touch gestures on the enlarged poster: pinch to zoom, drag to move a zoomed
 * picture, a double tap to zoom in or out, and, when not zoomed, a pull down
 * that closes it.
 */
export function usePosterGestures(
  box: React.RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<Touch1>({ x: 0, y: 0 });
  const [pull, setPull] = useState(0);
  // Eased only when a gesture ends; while one goes on, it just follows.
  const [easing, setEasing] = useState(false);
  const gesture = useRef<Gesture>(null);
  const lastTap = useRef(0);

  // How far a picture zoomed to `s` can be moved before its edge shows.
  const limit = (s: number) => {
    const rect = box.current?.getBoundingClientRect();
    return {
      x: rect ? ((s - 1) * rect.width) / 2 : 0,
      y: rect ? ((s - 1) * rect.height) / 2 : 0,
    };
  };
  const place = (s: number, x: number, y: number) => {
    const max = limit(s);
    setPan({ x: clamp(x, -max.x, max.x), y: clamp(y, -max.y, max.y) });
  };
  const reset = () => {
    setEasing(true);
    setScale(1);
    setPan({ x: 0, y: 0 });
    setPull(0);
  };

  const onTouchStart = (e: TouchEvent) => {
    setEasing(false);
    const [a, b] = [e.touches[0], e.touches[1]];
    if (b) {
      gesture.current = { kind: "pinch", dist: distance(a, b), scale };
    } else {
      gesture.current = {
        kind: "one",
        at: { x: a.clientX, y: a.clientY },
        pan,
        moved: false,
      };
    }
  };

  const onTouchMove = (e: TouchEvent) => {
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "pinch" && e.touches.length === 2) {
      const next = clamp(
        (g.scale * distance(e.touches[0], e.touches[1])) / g.dist,
        1,
        MAX_SCALE,
      );
      setScale(next);
      place(next, pan.x, pan.y);
      return;
    }
    if (g.kind !== "one" || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - g.at.x;
    const dy = t.clientY - g.at.y;
    if (Math.abs(dx) > TAP_SLOP_PX || Math.abs(dy) > TAP_SLOP_PX)
      g.moved = true;
    if (scale > 1) {
      place(scale, g.pan.x + dx, g.pan.y + dy);
    } else if (dy > 0 && Math.abs(dx) <= dy) {
      // Not zoomed: a pull down, which closes it if far enough.
      setPull(dy);
    } else {
      setPull(0);
    }
  };

  const onTouchEnd = (e: TouchEvent) => {
    // A finger is still down: let the gesture finish with the last one.
    if (e.touches.length > 0) {
      gesture.current = null;
      return;
    }
    const g = gesture.current;
    gesture.current = null;
    if (g?.kind === "one") {
      if (pull > CLOSE_PX && scale === 1) return onClose();
      if (!g.moved) {
        // A tap; two close together zoom in, or back out.
        const now = Date.now();
        if (now - lastTap.current < DOUBLE_TAP_MS) {
          lastTap.current = 0;
          setEasing(true);
          if (scale > 1) return reset();
          setScale(DOUBLE_TAP_SCALE);
          return setPan({ x: 0, y: 0 });
        }
        lastTap.current = now;
      }
    }
    // Pinched back down to nearly nothing, or let go of a pull: settle.
    if (scale < 1.05 || pull) return reset();
    setEasing(true);
  };

  return {
    handlers: { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel: reset },
    /** Moves the whole box while pulling down. */
    boxStyle: {
      transform: pull ? `translateY(${pull}px)` : undefined,
      transition: easing ? "transform 200ms ease-out" : undefined,
    },
    /** Zooms and moves the picture inside the box. */
    pictureStyle: {
      transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
      transition: easing ? "transform 200ms ease-out" : undefined,
    },
  };
}
