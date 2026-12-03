import { useCallback, useState } from "react";
import { cn } from "@/lib/cn";

/** A description. Compact, it shows three lines on a phone and two on a desktop, and offers the rest. */
export function Overview({
  text,
  compact,
}: {
  text: string;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [cut, setCut] = useState(false);

  // Whether four lines really hide anything, which depends on the width.
  const measure = useCallback((element: HTMLParagraphElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => {
      // An opened one keeps its button, to close it again.
      if (element.dataset.open !== "true") {
        setCut(element.scrollHeight > element.clientHeight);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (!compact) return <p className="break-words text-secondary">{text}</p>;

  // The clip is a height, so "Show more" can sit over the end of the last
  // line, as it would inline.
  return (
    <div className="relative mt-2">
      <p
        ref={measure}
        data-open={expanded}
        className={cn(
          "text-sm leading-[21px] break-words text-secondary",
          !expanded && "max-h-[63px] overflow-hidden min-[720px]:max-h-[42px]",
        )}
      >
        {text}
      </p>
      {cut && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className={cn(
            "min-h-[21px] rounded-sm text-sm font-semibold text-accent-hover outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
            expanded
              ? "block"
              : "absolute right-0 bottom-0 bg-surface pl-6 shadow-[-12px_0_10px_var(--surface)]",
          )}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}
