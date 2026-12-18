"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { DoneIcon, ListIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import { cn } from "@/lib/cn";
import { openGroup, showEntry } from "@/lib/jumpTo";
import type { JumpItem } from "@/lib/jumpStops";
import { STATUS_LABEL, type Status } from "@/lib/status";

const go = (item: JumpItem) =>
  item.entry ? showEntry(item.id) : openGroup(item.id);

const elementOf = (item: JumpItem) =>
  item.entry
    ? document.querySelector<HTMLElement>(
        `[data-entry-id="${CSS.escape(item.id)}"]`,
      )
    : document.getElementById(item.id);

/** Which stop is on screen: the last one whose top has passed the top edge. */
function useActive(items: JumpItem[]) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const first = items[0] && elementOf(items[0]);
      if (!first) return;
      // The panel the page scrolls in: its top edge is where a jump lands.
      let scroller: HTMLElement | null = first.parentElement;
      while (
        scroller &&
        !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)
      ) {
        scroller = scroller.parentElement;
      }
      const top = (scroller?.getBoundingClientRect().top ?? 0) + 96;
      let current = 0;
      items.forEach((item, index) => {
        const element = elementOf(item);
        if (element && element.getBoundingClientRect().top <= top) {
          current = index;
        }
      });
      setActive(current);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    // The page scrolls inside its own panel, so every scroll is heard.
    document.addEventListener("scroll", queue, true);
    window.addEventListener("resize", queue);
    queue();
    return () => {
      document.removeEventListener("scroll", queue, true);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, [items]);
  return active;
}

/** Whether the list the rail belongs to is on screen. */
function useInView(scope: RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = scope.current;
    if (!element) return;
    const watcher = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [scope]);
  return inView;
}

/** Space the rail needs right of the page's content box: its width plus a gap. */
const RAIL = 32;
const GAP = 16;
/** Gutter wide enough for the pills; the card, which opens leftwards, wants more. */
const NEED = RAIL + GAP;
const NEED_CARD = 64;
/** Narrower windows leave the rail out altogether. */
const MIN_WINDOW = 1100;

/**
 * Where the rail stands: fixed in the gutter just right of the page's content
 * box, outside it, so nothing in the box clips it or has to make room. `null`
 * when the window or the gutter is too narrow.
 */
function usePlace(scope: RefObject<HTMLElement | null>) {
  const [place, setPlace] = useState<{ left: number; card: boolean } | null>(
    null,
  );
  useEffect(() => {
    const box = scope.current?.closest<HTMLElement>("[data-page-container]");
    if (!box) return;
    const measure = () => {
      const gutter =
        document.documentElement.clientWidth -
        box.getBoundingClientRect().right;
      setPlace(
        window.innerWidth >= MIN_WINDOW && gutter >= NEED
          ? {
              left: box.getBoundingClientRect().right + GAP,
              card: gutter >= NEED_CARD,
            }
          : null,
      );
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(box);
    window.addEventListener("resize", measure);
    return () => {
      watcher.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [scope]);
  return place;
}

/** More stops than this: the rail scrolls, and the card gives way to a title. */
const MANY = 25;

const DOT: Record<Status, string> = {
  done: "bg-accent",
  progress: "bg-surface shadow-[inset_0_0_0_2px_var(--accent)]",
  new: "bg-surface shadow-[inset_0_0_0_1.5px_var(--accent-line)]",
};

const Key = ({ children }: { children: string }) => (
  <kbd className="rounded-[5px] bg-bg/15 px-1.5 py-px font-mono text-[10.5px]">
    {children}
  </kbd>
);

/**
 * A quick way to a season, a range of chapters or a film: dots down the edge
 * of the list on a wide screen, a button and a list on a phone. A click opens
 * the group if it is closed and goes to it. Left out when there is one stop.
 */
export function JumpRail({
  items,
  scope,
  noun,
  verb,
  order,
}: {
  items: JumpItem[];
  /** "read" or "watched", for "3 of 8 read". */
  verb: string;
  /** Which end the first stop is, so it can say so. */
  order?: "newest" | "oldest";
  /** The list it belongs to, so the phone button shows only beside it. */
  scope: RefObject<HTMLElement | null>;
  /** "seasons", "chapters" or "films", for the names it gives itself. */
  noun: string;
}) {
  const seen = useActive(items);
  // The stop you chose stays lit until you move the page yourself.
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => {
    if (chosen === null) return;
    const release = () => setChosen(null);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
    };
  }, [chosen]);
  const picked = items.findIndex((item) => item.id === chosen);
  const active = picked >= 0 ? picked : seen;
  const choose = (item: JumpItem) => {
    setChosen(item.id);
    go(item);
  };
  const inView = useInView(scope);
  const list = useRef<HTMLOListElement>(null);
  // With very many stops the rail scrolls inside itself; keep the lit one in view.
  const many = items.length > MANY;
  useEffect(() => {
    const rail = list.current;
    const stop = rail?.children[active]?.firstElementChild;
    if (!many || !rail || !(stop instanceof HTMLElement)) return;
    rail.scrollTop = stop.offsetTop - rail.clientHeight / 2 + 15;
  }, [active, many]);
  /** Up and Down move between the stops. */
  const onKeys = (event: KeyboardEvent<HTMLOListElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const stops = [...(list.current?.querySelectorAll("button") ?? [])];
    const at = stops.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    // Held here even at the ends, so the page does not scroll under the keys.
    event.preventDefault();
    stops[at + (event.key === "ArrowDown" ? 1 : -1)]?.focus();
  };
  const [sheet, setSheet] = useState(false);
  const place = usePlace(scope);
  if (items.length < 2) return null;
  const current = items[Math.min(active, items.length - 1)];

  return (
    <>
      {place &&
        inView &&
        createPortal(
          <nav
            aria-label={`Jump to ${noun}`}
            style={{ left: place.left }}
            className="fixed top-24 z-20 w-8"
          >
            <div className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className="mb-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted uppercase"
              >
                Jump
              </span>
              <ol
                ref={list}
                onKeyDown={onKeys}
                className={cn(
                  "flex flex-col gap-1",
                  many && "max-h-[calc(100vh-120px)] overflow-hidden",
                )}
              >
                {items.map((item, index) => {
                  const share = item.total
                    ? item.status === "progress" && item.total === 1
                      ? 0.5
                      : item.done / item.total
                    : 0;
                  const words = `${item.label}, ${item.done} of ${item.total} ${verb}`;
                  return (
                    <li key={item.id} className="group/pill relative">
                      <button
                        type="button"
                        onClick={() => choose(item)}
                        aria-label={`${words}${item.next ? ", up next" : ""}`}
                        aria-current={index === active ? "true" : undefined}
                        title={many ? words : undefined}
                        className="peer flex h-[30px] w-[22px] cursor-pointer items-center justify-center outline-none"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "relative block h-5 overflow-hidden rounded-full bg-(--accent-line) transition-[width,box-shadow] duration-(--dur-fast) ease-(--ease) group-focus-within/pill:w-2.5 group-hover/pill:w-2.5 peer-focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none",
                            index === active
                              ? "w-2.5 shadow-[0_0_0_3px_var(--ring)]"
                              : "w-1.5",
                          )}
                        >
                          <span
                            className={cn(
                              "absolute inset-x-0 bottom-0",
                              share >= 1 ? "bg-(--success)" : "bg-accent",
                            )}
                            style={{ height: `${share * 100}%` }}
                          />
                        </span>
                      </button>
                      {!many && place.card && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 right-full mr-3 w-max max-w-[260px] -translate-y-1/2 rounded-[12px] bg-primary px-3.5 py-3 text-bg opacity-0 shadow-(--shadow-popover) transition-opacity duration-(--dur-fast) group-focus-within/pill:opacity-100 group-hover/pill:opacity-100 motion-reduce:transition-none"
                        >
                          <span className="block text-[13px] leading-snug font-bold">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-[12px] text-bg/70 tabular-nums">
                            {item.done} of {item.total} {verb}
                            {item.next && " · up next"}
                          </span>
                          <span className="mt-2 block h-[5px] overflow-hidden rounded-full bg-bg/25">
                            <span
                              className={cn(
                                "block h-full rounded-full",
                                share >= 1
                                  ? "bg-(--success)"
                                  : "bg-[color-mix(in_srgb,var(--accent)_60%,white)]",
                              )}
                              style={{ width: `${share * 100}%` }}
                            />
                          </span>
                          {index === 0 && order && (
                            <span className="mt-2 block text-[11.5px] font-semibold">
                              {order === "newest" ? "Newest" : "Oldest"} · jump
                              to top
                            </span>
                          )}
                          <span className="mt-1.5 hidden text-[11.5px] text-bg/70 group-has-[:focus-visible]/pill:block">
                            <Key>↑</Key> <Key>↓</Key> navigate ·{" "}
                            <Key>Enter</Key> jump
                          </span>
                          <span className="absolute top-1/2 -right-1 size-2 -translate-y-1/2 rotate-45 rounded-[2px] bg-primary" />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </nav>,
          document.body,
        )}
      {inView && !place && (
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
          className="fixed right-[4.5rem] bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 inline-flex h-11 max-w-[calc(100vw-6.5rem)] items-center gap-2 rounded-full bg-raised px-4 text-[14px] font-semibold text-primary shadow-(--shadow-popover) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] lg:bottom-6 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-accent max-[720px]:[body:has([data-bottom-bar])_&]:bottom-[calc(5rem+env(safe-area-inset-bottom))]"
        >
          <ListIcon />
          <span className="truncate">{current.label}</span>
        </button>
      )}
      {sheet && (
        <Modal
          size="sm"
          title={`Jump to ${noun}`}
          description={`${items.length} ${noun}`}
          onClose={() => setSheet(false)}
        >
          <ul className="flex flex-col gap-1">
            {items.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSheet(false);
                    // After the list has closed and given focus back.
                    setTimeout(() => choose(item), 250);
                  }}
                  aria-current={index === active ? "location" : undefined}
                  className={cn(
                    "flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-left outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)]",
                    index === active && "bg-accent-soft",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-3 shrink-0 rounded-full",
                      DOT[item.status],
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                    {item.label}
                  </span>
                  {item.next && (
                    <span className="shrink-0 rounded-full bg-(--soft) px-2 py-0.5 text-[11.5px] font-bold text-(--accent-strong)">
                      Up next
                    </span>
                  )}
                  <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-muted tabular-nums [&_svg]:size-3.5">
                    {item.status === "done" && <DoneIcon />}
                    {item.total > 1 ? `${item.done}/${item.total}` : ""}
                    <span className="sr-only">{STATUS_LABEL[item.status]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  );
}
