import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/**
 * Where a sliding pill sits behind a row of tabs: the chosen tab's left edge
 * and width. It is measured again when the row resizes, when fonts arrive and
 * whenever `shape` (anything that changes a tab's width) changes, so it can't
 * end up offset from its tab. The first placement doesn't slide.
 */
export function useSlidingPill(value: string, shape: string) {
  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef(new Map<string, HTMLElement>());
  const [box, setBox] = useState<{ x: number; w: number }>();
  const [animate, setAnimate] = useState(false);

  const measure = useCallback(() => {
    const tab = tabs.current.get(value);
    if (tab) setBox({ x: tab.offsetLeft, w: tab.offsetWidth });
  }, [value]);

  useLayoutEffect(() => {
    measure();
  }, [measure, shape]);

  useEffect(() => {
    // After the first placement, so it doesn't slide in from nowhere.
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    // Late fonts change the words' widths.
    void document.fonts?.ready.then(measure);
    return () => watch.disconnect();
  }, [measure]);

  return { track, tabs, box, animate };
}
