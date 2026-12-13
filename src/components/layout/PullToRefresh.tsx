"use client";

import { useEffect, useState, type RefObject } from "react";
import { ArrowDownIcon, RefreshIcon } from "@/components/ui/icons";
import { savesSettled } from "@/context/saveQueue";
import { isInstalled } from "@/lib/installPrompt";
import { cn } from "@/lib/cn";

/** How far the page follows the finger, and how far counts as a pull. */
const MAX_PX = 110;
const ARM_PX = 70;
const HOLD_PX = 56;
const SHOWN_MS = 700;
/** Anything open on top of the page: a pull then belongs to it, not the page. */
const OPEN =
  "[aria-modal='true'], [role='dialog'], [role='menu'], [role='listbox']";

/** A scroller between the finger and the page that is not at its top. */
function scrolledInside(target: EventTarget | null, page: HTMLElement) {
  for (let el = target as HTMLElement | null; el && el !== page;) {
    if (el.scrollTop > 0) return true;
    el = el.parentElement;
  }
  return false;
}

/**
 * Pull the page down from the top to reload it, as apps do. Only in the
 * installed app on a touch screen, never over a dialog or menu. It reloads the
 * whole page (after pending saves finish); nothing is announced beyond the
 * spinner.
 */
export function PullToRefresh({
  scrollRef,
  contentRef,
}: {
  scrollRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
}) {
  const [offset, setOffset] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [settling, setSettling] = useState(false);

  useEffect(() => {
    const page = scrollRef.current;
    const content = contentRef.current;
    if (!page || !content) return;
    if (!isInstalled() || !window.matchMedia("(pointer: coarse)").matches)
      return;

    let start: { x: number; y: number } | null = null;
    let pulling = false;
    let armed = false;
    let busy = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const show = (px: number, ease: boolean) => {
      setSettling(ease && !still.matches);
      setOffset(px);
      content.style.transition =
        ease && !still.matches ? "transform 220ms ease" : "none";
      content.style.transform = px ? `translateY(${px}px)` : "";
    };

    const begin = (e: TouchEvent) => {
      start = null;
      if (busy || e.touches.length !== 1) return;
      if (page.scrollTop > 0 || scrolledInside(e.target, page)) return;
      if (document.querySelector(OPEN)) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      pulling = false;
    };

    const move = (e: TouchEvent) => {
      if (!start) return;
      const dy = e.touches[0].clientY - start.y;
      const dx = Math.abs(e.touches[0].clientX - start.x);
      if (!pulling) {
        // Up, or mostly sideways: an ordinary scroll or swipe.
        if (dy < 0 || (dy > 8 && dx > dy)) return void (start = null);
        if (dy < 8) return;
        // The page moved on its own meanwhile, or something opened.
        if (page.scrollTop > 0 || document.querySelector(OPEN))
          return void (start = null);
        pulling = true;
      }
      if (dy <= 0) {
        show(0, false);
        armed = false;
        return;
      }
      e.preventDefault();
      const px = Math.min(MAX_PX, dy * 0.5);
      const now = px >= ARM_PX;
      if (now && !armed) navigator.vibrate?.(8);
      armed = now;
      show(px, false);
    };

    const end = async () => {
      if (!pulling) return void (start = null);
      start = null;
      pulling = false;
      if (!armed) return show(0, true);
      armed = false;
      busy = true;
      setRefreshing(true);
      show(HOLD_PX, true);
      // A full reload, once anything you changed has been saved.
      await Promise.all([
        savesSettled().catch(() => {}),
        new Promise((done) => setTimeout(done, SHOWN_MS)),
      ]);
      window.location.reload();
    };

    // Not passive for the move: it holds the page still while it is pulled.
    page.addEventListener("touchstart", begin, { passive: true });
    page.addEventListener("touchmove", move, { passive: false });
    page.addEventListener("touchend", end, { passive: true });
    page.addEventListener("touchcancel", end, { passive: true });
    return () => {
      page.removeEventListener("touchstart", begin);
      page.removeEventListener("touchmove", move);
      page.removeEventListener("touchend", end);
      page.removeEventListener("touchcancel", end);
      content.style.transform = "";
      content.style.transition = "";
    };
  }, [scrollRef, contentRef]);

  if (offset === 0 && !refreshing) return null;
  const ready = offset >= ARM_PX;
  return (
    <div
      aria-hidden={!refreshing}
      className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center"
      style={{
        transform: `translateY(${Math.max(0, offset - 44)}px)`,
        opacity: Math.min(1, offset / 40),
        transition: settling
          ? "transform 220ms ease, opacity 220ms ease"
          : "none",
      }}
    >
      <span className="mt-1 grid size-10 place-items-center rounded-full border border-border bg-raised text-accent shadow-(--shadow-pop)">
        {refreshing ? (
          <span className="animate-spin motion-reduce:animate-none [&_svg]:size-5">
            <RefreshIcon />
          </span>
        ) : (
          <span
            className={cn(
              "transition-transform duration-150 motion-reduce:transition-none [&_svg]:size-5",
              ready && "rotate-180",
            )}
          >
            <ArrowDownIcon />
          </span>
        )}
      </span>
      {refreshing && (
        <span role="status" className="sr-only">
          Refreshing
        </span>
      )}
    </div>
  );
}
