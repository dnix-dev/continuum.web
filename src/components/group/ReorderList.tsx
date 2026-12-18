"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Poster } from "@/components/media/Poster";
import { TypeChip, titleFacts } from "@/components/group/titleParts";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  GripIcon,
  KeyboardIcon,
} from "@/components/ui/icons";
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

/** How long a moved row stays marked. */
const MARKED_MS = 1500;

const STEP =
  "flex size-[34px] items-center justify-center rounded-[11px] bg-hover text-secondary outline-none transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-selected hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)] aria-disabled:pointer-events-none aria-disabled:opacity-35 min-[640px]:size-9 [&_svg]:size-[18px]";

type Kind = "handle" | "up" | "down";

/**
 * A group's titles as rows to put in order. Drag the handle (mouse or touch),
 * use the arrow buttons, or pick a row up with the keyboard: Space or Enter,
 * the arrow keys, then Space or Enter to drop it, or Escape to put it back.
 * Each move made is kept at once; a keyboard pick-up is kept when dropped.
 */
export function ReorderList({
  items,
  onReorder,
}: {
  /** In the group's current order. */
  items: MediaItem[];
  onReorder: (itemIds: string[]) => void;
}) {
  const order = items.map((item) => item.id);
  const hintId = useId();
  // While a handle is held: which row, how far it has been pulled, where it
  // would land, and where every row rests. Rows stay put until it is let go.
  const [drag, setDrag] = useState<{
    id: string;
    pull: number;
    to: number;
    height: number;
    tops: number[];
    /** The held row's own height: the drop slot is as tall. */
    own: number;
  } | null>(null);
  // A row picked up with the keyboard, and the order as it stands for now.
  const [lift, setLift] = useState<{ id: string; order: string[] } | null>(
    null,
  );
  const [marked, setMarked] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const byId = new Map(items.map((item) => [item.id, item]));
  const rows = useRef(new Map<string, HTMLElement>());
  const buttons = useRef(new Map<string, HTMLElement>());
  const refocus = useRef<{ id: string; kind: Kind } | null>(null);

  // A moved row is drawn again in its new place; the button gets focus back.
  useLayoutEffect(() => {
    const target = refocus.current;
    if (!target) return;
    buttons.current.get(`${target.id}:${target.kind}`)?.focus();
    refocus.current = null;
  });

  useEffect(() => {
    if (!marked) return;
    const timer = window.setTimeout(() => setMarked(null), MARKED_MS);
    return () => window.clearTimeout(timer);
  }, [marked]);

  const title = (id: string) => byId.get(id)?.title ?? "";
  const place = (list: string[], id: string) =>
    `position ${list.indexOf(id) + 1} of ${list.length}`;

  /** Keeps a new order, marks the row, and says so. */
  const keep = (id: string, next: string[], kind?: Kind, verb = "moved to") => {
    if (next === order) return;
    if (kind) refocus.current = { id, kind };
    setMarked(id);
    onReorder(next);
    setSaid(`${title(id)} ${verb} ${place(next, id)}`);
  };

  const onHandleKey = (event: KeyboardEvent, id: string) => {
    const lifted = lift?.id === id;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!lifted) {
        setLift({ id, order });
        setSaid(`Picked up ${title(id)}, ${place(order, id)}`);
      } else {
        const next = lift.order;
        setLift(null);
        if (next.join() !== order.join())
          keep(id, next, "handle", "dropped at");
        else setSaid(`${title(id)} dropped at ${place(order, id)}`);
      }
      return;
    }
    if (event.key === "Escape" && lifted) {
      event.preventDefault();
      setLift(null);
      setSaid("Reorder cancelled");
      return;
    }
    const step =
      event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    if (lifted) {
      const next = move(lift.order, id, lift.order.indexOf(id) + step);
      if (next === lift.order) return;
      refocus.current = { id, kind: "handle" };
      setLift({ id, order: next });
      setSaid(`${title(id)} moved to ${place(next, id)}`);
    } else {
      keep(id, move(order, id, order.indexOf(id) + step), "handle");
    }
  };

  const startDrag = (event: PointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0 || lift) return;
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
    const tops = order.map((other) => rows.current.get(other)?.offsetTop ?? 0);
    // One row's height with the gap under it: how far the others shift.
    const height = order.length > 1 ? Math.abs(tops[1] - tops[0]) : 0;
    const own = rows.current.get(id)?.offsetHeight ?? 0;
    let to = from;
    setSaid(`Picked up ${title(id)}, ${place(order, id)}`);
    const onMoveEvent = (moved: globalThis.PointerEvent) => {
      const now = middles.filter((middle) => middle < moved.clientY).length;
      if (now !== to) {
        to = now;
        setSaid(`${title(id)} over ${place(move(order, id, to), id)}`);
      }
      setDrag({ id, pull: moved.clientY - startY, to, height, tops, own });
    };
    const end = () => {
      handle.removeEventListener("pointermove", onMoveEvent);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      setDrag(null);
      if (to !== from) keep(id, move(order, id, to), undefined, "dropped at");
      else setSaid(`${title(id)} dropped at ${place(order, id)}`);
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

  const shown = lift ? lift.order : order;

  return (
    <div className="max-[639.98px]:pb-20">
      <ol
        aria-label="Titles, in order"
        className="relative flex flex-col gap-2"
      >
        {shown.map((id, index) => {
          const item = byId.get(id);
          if (!item) return null;
          const held = drag?.id === id || lift?.id === id;
          const lit = !held && marked === id;
          const solid = held || lit;
          return (
            <li
              key={id}
              ref={(node) => {
                if (node) rows.current.set(id, node);
                else rows.current.delete(id);
              }}
              style={
                drag
                  ? {
                      transform: `translateY(${shift(index)}px)`,
                    }
                  : undefined
              }
              className={cn(
                "group/row relative flex h-[84px] items-center gap-2 rounded-[18px] border py-2 pr-2 pl-0.5 transition-[background-color,box-shadow,border-color] duration-300 ease-(--ease) before:absolute before:inset-y-3.5 before:left-0 before:w-1 before:rounded-r-[4px] before:bg-accent before:transition-opacity before:duration-300 motion-reduce:transition-none min-[640px]:h-[76px] min-[640px]:gap-3 min-[640px]:pr-3 min-[640px]:pl-1.5",
                lit
                  ? "border-transparent bg-(--soft) shadow-[inset_0_0_0_1px_var(--bord)] before:opacity-100"
                  : "border-border bg-surface before:opacity-0",
                // No hover on the others while one is being dragged.
                !lit && !drag && "hover:border-(--bord)",
                // The others slide aside as the held row is dragged.
                drag &&
                  !held &&
                  "transition-transform duration-150 ease-(--ease)",
                // Lifted, level: less than a card would be, as a row is
                // wide.
                held &&
                  "z-10 cursor-grabbing border-transparent opacity-[0.96] shadow-(--shadow-title-drag) motion-safe:scale-[1.01]",
              )}
            >
              <button
                type="button"
                ref={(node) => {
                  if (node) buttons.current.set(`${id}:handle`, node);
                  else buttons.current.delete(`${id}:handle`);
                }}
                aria-label={`Reorder ${item.title}`}
                aria-describedby={hintId}
                aria-pressed={lift?.id === id}
                onPointerDown={(event) => startDrag(event, id)}
                onKeyDown={(event) => onHandleKey(event, id)}
                onBlur={() => lift?.id === id && setLift(null)}
                // The page must not scroll while the handle is dragged.
                className={cn(
                  "flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-[12px] text-muted outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] active:cursor-grabbing min-[640px]:w-9 [&_svg]:size-5",
                  !drag &&
                    "group-hover/row:bg-(--soft) group-hover/row:text-accent",
                  held && "cursor-grabbing bg-(--soft) text-accent",
                )}
              >
                <GripIcon />
              </button>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-[26px] shrink-0 items-center justify-center rounded-[8px] text-[13px] font-bold tabular-nums min-[640px]:size-8 min-[640px]:rounded-[10px] min-[640px]:text-sm",
                  solid
                    ? "bg-accent text-on-accent"
                    : "bg-hover text-secondary",
                )}
              >
                {index + 1}
              </span>
              <span className="block h-14 w-[38px] shrink-0 overflow-hidden rounded-[9px] shadow-(--shadow-poster-row) min-[640px]:h-[58px] min-[640px]:w-10">
                <Poster
                  id={item.id}
                  title={item.title}
                  src={item.posterUrl}
                  className="aspect-auto size-full rounded-none"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-5 font-semibold text-primary">
                  <span className="line-clamp-2 leading-[1.25] min-[640px]:hidden">
                    {item.title}
                  </span>
                  <span className="max-[639.98px]:hidden">
                    <Marquee>{item.title}</Marquee>
                  </span>
                </span>
                <span className="mt-1 flex items-center gap-2 text-[12px] text-muted">
                  <TypeChip>{titleFacts(item).type}</TypeChip>
                  {item.year !== undefined && item.year}
                </span>
              </span>
              <span className="flex shrink-0 flex-col gap-1 min-[640px]:flex-row min-[640px]:gap-1.5">
                {(["up", "down"] as const).map((way) => {
                  const end = way === "up" ? 0 : shown.length - 1;
                  const off = index === end;
                  return (
                    <button
                      key={way}
                      type="button"
                      ref={(node) => {
                        if (node) buttons.current.set(`${id}:${way}`, node);
                        else buttons.current.delete(`${id}:${way}`);
                      }}
                      aria-label={`Move ${item.title} ${way}`}
                      aria-disabled={off || undefined}
                      onClick={() =>
                        !off &&
                        keep(
                          id,
                          move(order, id, index + (way === "up" ? -1 : 1)),
                          way,
                        )
                      }
                      className={STEP}
                    >
                      {way === "up" ? <ArrowUpIcon /> : <ArrowDownIcon />}
                    </button>
                  );
                })}
              </span>
            </li>
          );
        })}
        {drag && drag.height > 0 && (
          <li
            aria-hidden="true"
            style={{ top: drag.tops[drag.to], height: drag.own }}
            className="pointer-events-none absolute inset-x-0 flex items-center justify-center rounded-[20px] border-2 border-dashed border-(--bord) bg-(--soft) text-[13px] font-semibold text-accent-hover opacity-70"
          >
            Drop here
          </li>
        )}
      </ol>
      <p
        id={hintId}
        className="mt-3 flex items-center gap-1.5 text-[12.5px] leading-[1.4] text-muted max-[639.98px]:hidden [&_svg]:size-3.5"
      >
        <KeyboardIcon />
        Keyboard: Space to pick up, arrow keys to move, Space to drop, Esc to
        cancel.
      </p>
      <p aria-live="assertive" className="sr-only">
        {said}
      </p>
    </div>
  );
}
