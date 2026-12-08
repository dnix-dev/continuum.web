import { useEffect, useState, type RefObject } from "react";

/**
 * Whether an element is at least `min` px wide, read from the element itself, so
 * a grid follows the room it is given (the sidebar open or as an icon rail). Never on a screen under 1024px.
 * Wide until it has been measured.
 */
export function useGridWide(ref: RefObject<HTMLElement | null>, min = 720) {
  const [wide, setWide] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Below 1024px, the phone and tablet layout, it is never wide.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const update = () =>
      setWide(desktop.matches && element.clientWidth >= min);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, min]);

  return wide;
}
