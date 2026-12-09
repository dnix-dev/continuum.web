"use client";

import { useEffect, useState, type RefObject } from "react";
import { ChevronUpIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

// Phones only: appears once the page has been scrolled down a screen or so.
export function BackToTop({
  scrollRef,
}: {
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => setShown(el.scrollTop > 400);
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, [scrollRef]);

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={shown ? 0 : -1}
      onClick={() =>
        scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
      }
      className={cn(
        "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 inline-flex size-11 items-center justify-center rounded-full border border-border bg-glass text-primary shadow-md backdrop-blur-glass transition-[opacity,translate] duration-(--dur-base) ease-(--ease) lg:hidden",
        shown ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
      )}
    >
      <ChevronUpIcon />
    </button>
  );
}
