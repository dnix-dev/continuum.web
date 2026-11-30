import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { flushSync } from "react-dom";

const HOLD_MS = 350;
const SLOP_PX = 8; // movement allowed while still counting as a hold
const EDGE_PX = 72; // auto-scroll zone at the top and bottom
const SCROLL_STEP = 12;
const SETTLE_MS = 240; // matches --dur-base

const shift = (row: HTMLElement, y: number) => {
  row.style.transform = y ? `translateY(${y}px)` : "";
};

/**
 * Hold a row's handle, then drag to reorder it within its list. Rows are `<li
 * data-entry-id>`. While dragging, the other rows slide to open a gap; the new
 * order is applied once the dragged row has settled into it.
 */
export function useDragSort(onMove: (targetId: string) => void) {
  const stop = useRef<() => void>(null);
  const dragged = useRef(false);
  useEffect(() => () => stop.current?.(), []);

  const onPointerDown = (down: ReactPointerEvent<HTMLElement>) => {
    if (down.button !== 0 || stop.current) return;
    const row = down.currentTarget.closest("li");
    const list = row?.parentElement;
    const scroller = down.currentTarget.closest("main");
    if (!row || !list || !scroller) return;

    const startY = down.clientY;
    let pointerY = startY;
    let frame = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    // Measured when the hold completes, before anything has moved.
    let rows: HTMLElement[] = [];
    let boxes: DOMRect[] = [];
    let startScroll = 0;
    let space = 0; // how far a row slides to make room
    let from = -1;
    let to = -1;
    dragged.current = false;
    const active = () => from >= 0;
    const middle = (box: DOMRect) => box.top + box.height / 2;

    const update = () => {
      const offset = pointerY - startY + scroller.scrollTop - startScroll;
      shift(row, offset);
      const center = middle(boxes[from]) + offset;
      // The new position is how many other rows are now above the dragged one.
      to = boxes.filter((box, i) => i !== from && middle(box) < center).length;
      rows.forEach((other, i) => {
        if (i === from) return;
        if (i > from && i <= to) shift(other, -space);
        else if (i < from && i >= to) shift(other, space);
        else shift(other, 0);
      });
    };

    const tick = () => {
      const box = scroller.getBoundingClientRect();
      if (pointerY < box.top + EDGE_PX) scroller.scrollTop -= SCROLL_STEP;
      if (pointerY > box.bottom - EDGE_PX) scroller.scrollTop += SCROLL_STEP;
      update();
      frame = requestAnimationFrame(tick);
    };

    const hold = setTimeout(() => {
      rows = [...list.children] as HTMLElement[];
      boxes = rows.map((other) => other.getBoundingClientRect());
      from = rows.indexOf(row);
      to = from;
      const neighbour = boxes[from + 1] ?? boxes[from - 1];
      const gap = neighbour
        ? Math.abs(neighbour.top - boxes[from].top) -
          (boxes[from + 1] ? boxes[from] : neighbour).height
        : 0;
      space = boxes[from].height + Math.max(gap, 0);
      startScroll = scroller.scrollTop;
      dragged.current = true;
      rows.forEach((other) => (other.dataset.sorting = ""));
      row.dataset.dragging = "";
      navigator.vibrate?.(10);
      frame = requestAnimationFrame(tick);
    }, HOLD_MS);

    const unlisten = () => {
      clearTimeout(hold);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
    };

    const reset = () => {
      clearTimeout(settle);
      // Drop the transitions first, so nothing animates back.
      rows.forEach((other) => delete other.dataset.sorting);
      delete row.dataset.dragging;
      delete row.dataset.settling;
      rows.forEach((other) => shift(other, 0));
      stop.current = null;
    };

    const finish = (commit: boolean) => {
      unlisten();
      if (!active()) {
        stop.current = null;
        return;
      }
      if (!commit) to = from;

      // Glide into the gap (or back home), then apply the order.
      const target = boxes[to];
      const offset =
        to > from
          ? target.bottom - boxes[from].bottom
          : target.top - boxes[from].top;
      row.dataset.settling = "";
      // Positions are relative to where the list was when the drag began.
      shift(row, offset);
      if (!commit) rows.forEach((other) => other !== row && shift(other, 0));

      settle = setTimeout(() => {
        const targetId = rows[to].dataset.entryId;
        // Reorder and clear the offsets in the same frame, to avoid a jump.
        if (to !== from && targetId) flushSync(() => onMove(targetId));
        reset();
      }, SETTLE_MS);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerId !== down.pointerId) return;
      pointerY = event.clientY;
      // Moving before the hold completes means this isn't a hold.
      if (!active() && Math.abs(pointerY - startY) > SLOP_PX) finish(false);
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId === down.pointerId) finish(true);
    };
    const cancel = () => finish(false);
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(false);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    // Used if the row unmounts mid-drag: clean up without moving anything.
    stop.current = () => {
      unlisten();
      reset();
    };
  };

  return {
    onPointerDown,
    /** True when the press that just ended was a drag, not a tap. */
    wasDragged: () => dragged.current,
  };
}
