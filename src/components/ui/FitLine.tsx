"use client";

import { useLayoutEffect, useRef } from "react";

/** One line that gets as small as it must to show all of its text. */
export function FitLine({ text }: { text: string }) {
  const line = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = line.current;
    if (!el) return;
    let width = -1;
    const fit = () => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.style.fontSize = "";
      if (!width || el.scrollWidth <= width) return;
      let size =
        (parseFloat(getComputedStyle(el).fontSize) * width) / el.scrollWidth;
      el.style.fontSize = `${size}px`;
      // Letters don't scale exactly, so trim until nothing hangs over.
      while (size > 1 && el.scrollWidth > width) {
        size -= 0.25;
        el.style.fontSize = `${size}px`;
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    // The size it starts from changes with the window.
    const resized = () => {
      width = -1;
      fit();
    };
    window.addEventListener("resize", resized);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resized);
    };
  }, [text]);

  return (
    <span ref={line} className="block overflow-hidden whitespace-nowrap">
      {text}
    </span>
  );
}
