"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

/**
 * One line of text. When it is wider than its space it slides to its end and back,
 * so nothing is cut off; when it fits, it sits still.
 */
export function Marquee({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const boxEl = box.current;
    const textEl = text.current;
    if (!boxEl || !textEl) return;
    // A label folded away has next to no width, and nothing to slide.
    const measure = () =>
      setShift(
        boxEl.clientWidth > 8
          ? Math.max(0, textEl.offsetWidth - boxEl.clientWidth)
          : 0,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(boxEl);
    observer.observe(textEl);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={box}
      className={cn("block overflow-hidden whitespace-nowrap", className)}
    >
      <span
        ref={text}
        className={cn("inline-block", shift > 0 && "marquee-run")}
        style={
          {
            "--marquee-shift": `-${shift}px`,
            // The travel is 60% of this: 30px a second, so it reads steadily.
            "--marquee-time": `${Math.max(3, shift / 18)}s`,
            // One step for each screen pixel: between two, text looks blurred.
            "--marquee-steps": Math.round(
              shift * (globalThis.devicePixelRatio || 1),
            ),
          } as CSSProperties
        }
      >
        {children}
      </span>
    </span>
  );
}
