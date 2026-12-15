import { useCallback, useRef, type PointerEvent, type RefObject } from "react";

const CLOSE_PX = 80;
const FLICK_PX_PER_MS = 0.6;

/**
 * Pulling a phone's bottom sheet down by its handle or header: it follows the
 * finger, then closes if pulled past 80px or flicked, and snaps back otherwise.
 * Does nothing on wider screens, and never starts from a button.
 */
export function useSheetDrag(
  popup: RefObject<HTMLElement | null>,
  /** Return false to refuse: the sheet then snaps back instead of leaving. */
  onClose: () => boolean | void,
) {
  const start = useRef<{
    y: number;
    at: number;
    id: number;
    target: HTMLElement;
  } | null>(null);

  const move = useCallback(
    (offset: number, animate: boolean) => {
      const element = popup.current;
      if (!element) return;
      element.style.setProperty(
        "transition",
        animate ? "transform 180ms ease-out" : "none",
      );
      element.style.setProperty(
        "transform",
        offset ? `translateY(${offset}px)` : "",
      );
    },
    [popup],
  );

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!window.matchMedia("(max-width: 639px)").matches) return;
    const target = event.target as HTMLElement;
    // A button marked `data-drag-through` (a tap target laid over a picture)
    // can still start a pull; a tap on it, without a pull, presses it.
    if (
      target.closest("button, a, input") &&
      !target.closest("[data-drag-through]")
    )
      return;
    start.current = {
      y: event.clientY,
      at: event.timeStamp,
      id: event.pointerId,
      target,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!start.current) return;
    move(Math.max(0, event.clientY - start.current.y), false);
  };
  const end = (event: PointerEvent<HTMLElement>) => {
    const from = start.current;
    start.current = null;
    if (!from) return;
    const pulled = Math.max(0, event.clientY - from.y);
    const moved = Math.abs(event.clientY - from.y);
    const speed = pulled / Math.max(1, event.timeStamp - from.at);
    // The pointer is captured, so the tap never reaches the button itself.
    if (moved < 8 && event.type === "pointerup")
      from.target.closest<HTMLElement>("[data-drag-through]")?.click();
    if (pulled > CLOSE_PX || (pulled > 20 && speed > FLICK_PX_PER_MS)) {
      if (onClose() === false) move(0, true);
      else move(window.innerHeight, true);
    } else move(0, true);
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: end,
    onPointerCancel: end,
  };
}
