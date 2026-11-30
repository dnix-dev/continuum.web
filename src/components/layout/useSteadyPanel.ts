import { useEffect, type RefObject } from "react";

/**
 * Keeps a phone panel still while swiping. With its keyboard open, iOS drags
 * the whole screen, panel and all, so the first swipe puts the keyboard away.
 * After that, only the list scrolls.
 */
export function useSteadyPanel(
  open: boolean,
  input: RefObject<HTMLInputElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    // Whether the current swipe began with the keyboard open.
    let putAway = false;

    const start = () => {
      putAway = false;
    };
    const move = (event: TouchEvent) => {
      const field = input.current;
      if (field && document.activeElement === field) {
        putAway = true;
        // Focus stays inside the panel, which closes the keyboard.
        field.closest<HTMLElement>("[role=dialog]")?.focus({
          preventScroll: true,
        });
      }
      const list = (event.target as Element).closest("nav");
      const scrolls = list && list.scrollHeight > list.clientHeight;
      if (putAway || !scrolls) event.preventDefault();
    };

    document.addEventListener("touchstart", start, { passive: true });
    // Not passive, so the page behind can be held still.
    document.addEventListener("touchmove", move, { passive: false });
    return () => {
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchmove", move);
    };
  }, [open, input]);
}
