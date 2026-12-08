import { useEffect, useRef } from "react";

/**
 * Picking several at once: with Shift held, everything from the one picked last
 * to this one is picked, or unpicked if this one was. `active` is whether
 * picking is on.
 */
export function useRangePick(active: boolean) {
  const shift = useRef(false);
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!active) {
      last.current = null;
      return;
    }
    // The click itself is not always given to us, so the key is noted here.
    const note = (event: KeyboardEvent | MouseEvent) => {
      shift.current = event.shiftKey;
    };
    // A Shift-click would otherwise select the text between the two.
    const noSelection = (event: MouseEvent) => {
      if (event.shiftKey) event.preventDefault();
    };
    window.addEventListener("keydown", note, true);
    window.addEventListener("keyup", note, true);
    window.addEventListener("click", note, true);
    window.addEventListener("mousedown", noSelection, true);
    return () => {
      window.removeEventListener("keydown", note, true);
      window.removeEventListener("keyup", note, true);
      window.removeEventListener("click", note, true);
      window.removeEventListener("mousedown", noSelection, true);
    };
  }, [active]);

  /** What is picked once `id` is clicked; `order` is every id, as listed. */
  return (order: string[], picked: string[], id: string): string[] => {
    const from = shift.current ? order.indexOf(last.current ?? "") : -1;
    const to = order.indexOf(id);
    const range =
      from < 0 || to < 0
        ? [id]
        : order.slice(Math.min(from, to), Math.max(from, to) + 1);
    last.current = id;
    return picked.includes(id)
      ? picked.filter((one) => !range.includes(one))
      : [...new Set([...picked, ...range])];
  };
}
