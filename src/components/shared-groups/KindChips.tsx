"use client";

import { useEffect, useRef, useState } from "react";
import { kindParts, type KindCount } from "@/lib/kindsLine";
import { cn } from "@/lib/cn";

const GAP = 5;
const chip =
  "flex h-[22px] shrink-0 items-center gap-1 rounded-[7px] bg-hover px-2 text-[12px] font-semibold whitespace-nowrap text-secondary";
const more = "shrink-0 text-[12px] font-semibold whitespace-nowrap text-muted";
// A phone's half-width card: a little smaller.
const chipSmall =
  "max-[459.98px]:h-5 max-[459.98px]:rounded-md max-[459.98px]:px-1.5 max-[459.98px]:text-[11px]";
const moreSmall = "max-[459.98px]:text-[11px]";

/** What is inside a group, on one line: the chips that fit, then "+N". */
export function KindChips({
  kinds,
  className,
  compact = false,
}: {
  kinds: KindCount[];
  className?: string;
  /** Smaller below 460px, for a card half the width of the screen. */
  compact?: boolean;
}) {
  const parts = kindParts(kinds);
  const all = parts.map((p) => `${p.count} ${p.word}`).join(", ");
  const box = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(parts.length);

  useEffect(() => {
    const boxEl = box.current;
    const rulerEl = ruler.current;
    if (!boxEl || !rulerEl) return;
    const measure = () => {
      // The ruler holds every chip and, last, a "+N" to leave room for.
      const widths = [...rulerEl.children].map(
        (child) => (child as HTMLElement).offsetWidth,
      );
      const plus = widths.pop() ?? 0;
      let used = 0;
      let count = 0;
      for (const [index, width] of widths.entries()) {
        const next = used + (index ? GAP : 0) + width;
        const room = index === widths.length - 1 ? 0 : GAP + plus;
        if (next + room > boxEl.clientWidth) break;
        used = next;
        count = index + 1;
      }
      setFits(count);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(boxEl);
    return () => observer.disconnect();
  }, [all]);

  const chips = (list: typeof parts) =>
    list.map((part) => (
      <span key={part.type} className={cn(chip, compact && chipSmall)}>
        <b className="font-bold text-primary">{part.count}</b>
        {part.word}
      </span>
    ));

  return (
    <div
      ref={box}
      className={cn(
        "relative flex min-w-0 items-center gap-[5px] overflow-hidden",
        className,
      )}
    >
      {chips(parts.slice(0, fits))}
      {fits < parts.length && (
        // Above the card's stretched link, so its hint can show.
        <span
          title={all}
          className={cn(more, compact && moreSmall, "relative z-10")}
        >
          +{parts.length - fits}
        </span>
      )}
      <div
        ref={ruler}
        aria-hidden="true"
        className="invisible absolute top-0 left-0 flex"
      >
        {chips(parts)}
        <span className={cn(more, compact && moreSmall)}>+{parts.length}</span>
      </div>
    </div>
  );
}
