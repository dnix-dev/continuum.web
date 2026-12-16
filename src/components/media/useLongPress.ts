"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type MouseEvent,
  type PointerEvent,
} from "react";

/** As long as the numbered tiles wait. */
const PRESS_MS = 450;
/** A finger that moves this far is scrolling, not holding. */
const SLIP = 8;

const NO_SELECT = ["select-none", "[-webkit-touch-callout:none]"];

/**
 * No selecting anywhere until the finger lifts: the phone's own hold comes just
 * after ours, and would select words in the menu now under the finger.
 */
export function holdSelection() {
  const root = document.documentElement;
  root.classList.add(...NO_SELECT);
  window.getSelection()?.removeAllRanges();
  const ends = ["touchend", "touchcancel", "pointerup"];
  const refuse = (event: Event) => event.preventDefault();
  document.addEventListener("selectstart", refuse, true);
  const release = () => {
    ends.forEach((end) => document.removeEventListener(end, release, true));
    window.setTimeout(() => {
      document.removeEventListener("selectstart", refuse, true);
      root.classList.remove(...NO_SELECT);
      window.getSelection()?.removeAllRanges();
    }, 100);
  };
  ends.forEach((end) => document.addEventListener(end, release, true));
}

/**
 * Press and hold on a row or tile, by finger or pen up to 1024px: does `action`
 * in place of the tap. Presses on its own smaller buttons (the menu, a note)
 * are left to them.
 */
export function useLongPress(action?: () => void) {
  const timer = useRef<number>(undefined);
  const start = useRef<{ x: number; y: number; on: HTMLElement } | null>(null);
  // The hold has fired, so the tap that ends it is not a toggle.
  const fired = useRef(false);

  const stop = useCallback(() => window.clearTimeout(timer.current), []);
  useEffect(() => stop, [stop]);

  if (!action) return undefined;

  const fire = () => {
    stop();
    if (fired.current || !start.current) return;
    fired.current = true;
    // No click at all after the finger lifts: it would toggle the row, or land
    // on whatever the menu has put under it.
    start.current.on.addEventListener(
      "touchend",
      (event) => event.preventDefault(),
      { once: true, passive: false },
    );
    holdSelection();
    action();
  };
  // The menu is a child in React's eyes but not in the page: not ours.
  const ours = (event: { currentTarget: Element; target: EventTarget }) =>
    event.currentTarget.contains(event.target as Node);

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!ours(event)) return;
      fired.current = false;
      start.current = null;
      stop();
      const target = event.target as HTMLElement;
      if (
        event.pointerType === "mouse" ||
        !window.matchMedia("(max-width: 1024.98px)").matches ||
        target.closest("button:not([aria-pressed]):not([data-hold]), a")
      ) {
        return;
      }
      start.current = { x: event.clientX, y: event.clientY, on: target };
      timer.current = window.setTimeout(fire, PRESS_MS);
    },
    onPointerMove: (event: PointerEvent) => {
      const from = start.current;
      if (
        from &&
        Math.hypot(event.clientX - from.x, event.clientY - from.y) > SLIP
      ) {
        stop();
      }
    },
    onPointerUp: stop,
    // The page has started scrolling.
    onPointerCancel: stop,
    // Android says "held" this way, and would show its own menu.
    onContextMenu: (event: MouseEvent) => {
      if (!ours(event) || !start.current) return;
      event.preventDefault();
      fire();
    },
    onClickCapture: (event: MouseEvent) => {
      if (!ours(event) || !fired.current) return;
      fired.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}

export type LongPress = ReturnType<typeof useLongPress>;
