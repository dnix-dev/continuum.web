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
    const measure = () =>
      setShift(Math.max(0, textEl.offsetWidth - boxEl.clientWidth));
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
        style={{ "--marquee-shift": `-${shift}px` } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}
