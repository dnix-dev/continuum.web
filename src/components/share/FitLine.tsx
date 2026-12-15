"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Below this width the line is fitted; above it, it is left as styled. */
const FITTED = "(max-width: 639.98px)";

/**
 * One line of text that keeps its size while it fits its room, and shrinks, a
 * quarter of a pixel at a time, only as far as it takes to fit (down to `min`).
 * Above a phone's width it is left alone.
 */
export function FitLine({
  children,
  max,
  min = 5,
  className,
}: {
  children: ReactNode;
  /** The size in pixels it keeps when it fits. */
  max: number;
  /** The smallest it will shrink to. */
  min?: number;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const boxEl = box.current;
    const lineEl = line.current;
    if (!boxEl || !lineEl) return;
    const fit = () => {
      if (!window.matchMedia(FITTED).matches) {
        boxEl.style.fontSize = "";
        return;
      }
      let size = max;
      boxEl.style.fontSize = `${size}px`;
      while (size > min && lineEl.offsetWidth > boxEl.clientWidth) {
        size -= 0.25;
        boxEl.style.fontSize = `${size}px`;
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(boxEl);
    // The page's font arrives after the first measure.
    void document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [max, min]);

  return (
    <span
      ref={box}
      className={cn(
        "block overflow-hidden whitespace-nowrap sm:overflow-visible sm:whitespace-normal",
        className,
      )}
    >
      <span ref={line} className="inline-block max-w-none sm:max-w-full">
        {children}
      </span>
    </span>
  );
}
