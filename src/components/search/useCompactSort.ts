import { useEffect, useRef, useState } from "react";

/**
 * Whether the Sort dropdown should drop its value to make room for the type
 * chips beside it. The chips' box is `chips`; the dropdown's is `sort`. Sort
 * gives way first: when the chips run past their space it goes compact, and it
 * opens up again only once there is room for the words it left out. Past that,
 * the chips scroll.
 */
export function useCompactSort(deps: unknown[]) {
  const chips = useRef<HTMLDivElement>(null);
  const sort = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  // How wide Sort was with and without its value, as last seen.
  const widths = useRef({ open: 0, compact: 0 });

  useEffect(() => {
    const box = chips.current;
    const sortBox = sort.current;
    if (!box || !sortBox) return;
    const measure = () => {
      const line = box.querySelector("fieldset");
      if (!line) {
        // No chips to make room for.
        setCompact(false);
        return;
      }
      const spare = line.clientWidth - line.scrollWidth;
      if (!compact) {
        widths.current.open = sortBox.offsetWidth;
        if (spare < 0) setCompact(true);
      } else {
        widths.current.compact = sortBox.offsetWidth;
        const extra = widths.current.open - widths.current.compact;
        if (spare >= extra) setCompact(false);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, ...deps]);

  return { chips, sort, compact };
}
