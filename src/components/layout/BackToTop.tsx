"use client";

import { useEffect, useState, type RefObject } from "react";
import { ChevronUpIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

// Appears once the page has been scrolled down a screen or so. It follows the
// window, or the panel that does the scrolling when one is given.
export function BackToTop({
  scrollRef,
}: {
  scrollRef?: RefObject<HTMLElement | null>;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const panel = scrollRef?.current;
    const target = panel ?? window;
    const update = () =>
      setShown((panel ? panel.scrollTop : window.scrollY) > 400);
    update();
    target.addEventListener("scroll", update, { passive: true });
    return () => target.removeEventListener("scroll", update);
  }, [scrollRef]);

  const toTop = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    (scrollRef ? scrollRef.current : window)?.scrollTo({
      top: 0,
      behavior: still ? "auto" : "smooth",
    });
  };

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={shown ? 0 : -1}
      onClick={toTop}
      className={cn(
        "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 inline-flex size-11 items-center justify-center rounded-full border border-border bg-glass text-primary shadow-md backdrop-blur-glass transition-[opacity,translate] duration-(--dur-base) ease-(--ease) hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:right-6 lg:bottom-6",
        // Above a page's own bar along the bottom, on a phone.
        "max-[720px]:[body:has([data-bottom-bar])_&]:bottom-[calc(5rem+env(safe-area-inset-bottom))]",
        shown ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
      )}
    >
      <ChevronUpIcon />
    </button>
  );
}
