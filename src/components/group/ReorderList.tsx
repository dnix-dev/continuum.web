"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Poster } from "@/components/media/Poster";
import { TypeChip, titleFacts } from "@/components/group/titleParts";
import { ArrowDownIcon, ArrowUpIcon, GripIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

const move = (order: string[], id: string, to: number) => {
  const from = order.indexOf(id);
  if (from < 0 || to < 0 || to >= order.length || from === to) return order;
  const next = order.filter((other) => other !== id);
  next.splice(to, 0, id);
  return next;
};

const STEP =
  "flex size-10 items-center justify-center rounded-[12px] bg-hover text-secondary outline-none transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-selected hover:text-primary focus-visible:shadow-(--shadow-field-focus) disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[18px]";

/**
 * A group's titles as short rows to put in order: drag the handle, or use the
 * arrow buttons or the arrow keys on the handle. Each move is kept at once.
 */
export function ReorderList({
  items,
  ranked,
  onReorder,
}: {
  /** In the group's current order. */
  items: MediaItem[];
  ranked: boolean;
  onReorder: (itemIds: string[]) => void;
}) {
  const order = items.map((item) => item.id);
  // While a handle is held: which row, how far it has been pulled, and where
  // it would land. The rows stay where they are until it is let go.
  const [drag, setDrag] = useState<{
    id: string;
    pull: number;
    to: number;
    height: number;
  } | null>(null);
  const [said, setSaid] = useState("");
  const byId = new Map(items.map((item) => [item.id, item]));
  const rows = useRef(new Map<string, HTMLElement>());
  const handles = useRef(new Map<string, HTMLElement>());
  const refocus = useRef<string | null>(null);

  // A keyboard move re-draws the row; the handle gets its focus back.
  useLayoutEffect(() => {
    if (!refocus.current) return;
    handles.current.get(refocus.current)?.focus();
    refocus.current = null;
  });

  const keep = (id: string, next: string[], focus = false) => {
    if (next === order) return;
    if (focus) refocus.current = id;
    onReorder(next);
    const at = next.indexOf(id) + 1;
    setSaid(`${byId.get(id)?.title} moved to ${at} of ${next.length}`);
  };

  const onKey = (event: KeyboardEvent, id: string) => {
    const step =
      event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    keep(id, move(order, id, order.indexOf(id) + step), true);
  };

  const startDrag = (event: PointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0) return;
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const from = order.indexOf(id);
    const startY = event.clientY;
    // Where each other row's middle is, before anything moves.
    const middles = order.flatMap((other) => {
      if (other === id) return [];
      const box = rows.current.get(other)?.getBoundingClientRect();
      return box ? [box.top + box.height / 2] : [];
    });
    // One row's height with the gap under it: how far the others shift.
    const top = (at: number) =>
      rows.current.get(order[at])?.getBoundingClientRect().top ?? 0;
    const height = order.length > 1 ? Math.abs(top(1) - top(0)) : 0;
    let to = from;
    const onMoveEvent = (moved: globalThis.PointerEvent) => {
      to = middles.filter((middle) => middle < moved.clientY).length;
      setDrag({ id, pull: moved.clientY - startY, to, height });
    };
    const end = () => {
      handle.removeEventListener("pointermove", onMoveEvent);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      setDrag(null);
      if (to !== from) keep(id, move(order, id, to));
    };
    handle.addEventListener("pointermove", onMoveEvent);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  };

  // How far a row is pushed aside to open a gap where the held one would land.
  const shift = (index: number) => {
    if (!drag) return 0;
    const from = order.indexOf(drag.id);
    if (index === from) return drag.pull;
    if (from < drag.to && index > from && index <= drag.to) return -drag.height;
    if (from > drag.to && index < from && index >= drag.to) return drag.height;
    return 0;
  };

  return (
    <>
      <ol aria-label="Titles, in order" className="flex flex-col gap-2.5">
        {order.map((id, index) => {
          const item = byId.get(id);
          if (!item) return null;
          const held = drag?.id === id;
          return (
            <li
              key={id}
              ref={(node) => {
                if (node) rows.current.set(id, node);
                else rows.current.delete(id);
              }}
              style={
                drag
                  ? { transform: `translateY(${shift(index)}px)` }
                  : undefined
              }
              className={cn(
                "relative flex items-center gap-2.5 rounded-[16px] border border-border bg-surface p-2.5 shadow-(--shadow-entry) motion-reduce:transition-none",
                // The held row follows the pointer; the others slide aside.
                drag &&
                  !held &&
                  "transition-transform duration-(--dur-fast) ease-(--ease)",
                held && "z-10 border-accent shadow-(--shadow-entry-hover)",
              )}
            >
              <button
                type="button"
                ref={(node) => {
                  if (node) handles.current.set(id, node);
                  else handles.current.delete(id);
                }}
                aria-label={`Move ${item.title}. Press the up or down arrow key.`}
                onPointerDown={(event) => startDrag(event, id)}
                onKeyDown={(event) => onKey(event, id)}
                // The page must not scroll while the handle is dragged.
                className="flex size-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-[12px] text-muted outline-none hover:bg-hover hover:text-primary focus-visible:shadow-(--shadow-field-focus) active:cursor-grabbing"
              >
                <GripIcon />
              </button>
              {ranked && (
                <span
                  aria-hidden="true"
                  className="w-6 shrink-0 text-center text-[15px] font-bold text-accent tabular-nums"
                >
                  {index + 1}
                </span>
              )}
              <span className="block h-[54px] w-9 shrink-0 overflow-hidden rounded-[8px] shadow-(--shadow-poster-row)">
                <Poster
                  id={item.id}
                  title={item.title}
                  src={item.posterUrl}
                  className="aspect-auto size-full rounded-none"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-5 font-bold">
                  <Marquee>{item.title}</Marquee>
                </span>
                <span className="mt-1 flex items-center gap-2 text-[12px] text-muted">
                  <TypeChip>{titleFacts(item).type}</TypeChip>
                  {item.year !== undefined && item.year}
                </span>
              </span>
              <span className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  aria-label={`Move ${item.title} up`}
                  disabled={index === 0}
                  onClick={() => keep(id, move(order, id, index - 1))}
                  className={STEP}
                >
                  <ArrowUpIcon />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${item.title} down`}
                  disabled={index === order.length - 1}
                  onClick={() => keep(id, move(order, id, index + 1))}
                  className={STEP}
                >
                  <ArrowDownIcon />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p role="status" aria-live="polite" className="sr-only">
        {said}
      </p>
    </>
  );
}
