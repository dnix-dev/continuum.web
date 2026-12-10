"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Fades its content up the first time it is scrolled to. It is drawn visible,
 * and hidden only once the browser knows it is still below the screen, so
 * nothing is lost without JavaScript or with reduced motion.
 */
export function Reveal({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (row.getBoundingClientRect().top < window.innerHeight) return;
    row.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        row.dataset.reveal = "shown";
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(row);
    return () => {
      observer.disconnect();
      delete row.dataset.reveal;
    };
  }, []);

  return (
    <li
      ref={ref}
      className={cn(
        "data-[reveal=shown]:transition-[opacity,translate] data-[reveal=shown]:duration-400 data-[reveal=shown]:ease-(--ease)",
        "data-[reveal=waiting]:translate-y-4 data-[reveal=waiting]:opacity-0",
        className,
      )}
    >
      {children}
    </li>
  );
}
