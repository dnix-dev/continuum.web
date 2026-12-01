import { useCallback, useState } from "react";
import { cn } from "@/lib/cn";

/** A description. Compact, it shows three lines and offers the rest. */
export function Overview({
  text,
  compact,
}: {
  text: string;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [cut, setCut] = useState(false);

  // Whether three lines really hide anything, which depends on the width.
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

  return (
    <div>
      <p
        ref={measure}
        data-open={expanded}
        className={cn(
          "text-caption break-words text-secondary",
          !expanded && "line-clamp-3",
        )}
      >
        {text}
      </p>
      {cut && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="min-h-8 rounded-sm text-caption font-medium text-accent"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
