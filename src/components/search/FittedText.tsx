import { useCallback } from "react";

/**
 * Text that fills the height left for it and ends with "…" where that runs out.
 * Its parent must be a flex column with a height of its own.
 */
export function FittedText({ text }: { text: string }) {
  const fit = useCallback((box: HTMLDivElement | null) => {
    const words = box?.firstElementChild as HTMLElement | null | undefined;
    if (!box || !words) return;
    // How many whole lines fit depends on the card's width and what's above.
    const observer = new ResizeObserver(() => {
      const lineHeight = parseFloat(getComputedStyle(words).lineHeight);
      const lines = Math.floor(box.clientHeight / lineHeight);
      words.style.webkitLineClamp = String(lines);
      words.style.visibility = lines ? "" : "hidden";
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={fit} className="min-h-0 flex-1 overflow-hidden">
      <p className="line-clamp-3 text-caption break-words text-secondary">
        {text}
      </p>
    </div>
  );
}
