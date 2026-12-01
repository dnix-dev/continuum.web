import { useEffect, type RefObject } from "react";

const GAP = 8;

/** How far to scroll, and how much room that needs below the content. */
function lift(element: HTMLElement, field: Element, visibleBottom: number) {
  const main = element.closest("main");
  const block = field.closest("[data-above-keyboard]");
  if (!main || !block) return;
  element.style.marginBottom = "";
  // Enough to show the whole block, but never pushing the box off the top.
  const distance = Math.min(
    block.getBoundingClientRect().bottom + GAP - visibleBottom,
    field.getBoundingClientRect().top - main.getBoundingClientRect().top - GAP,
  );
  if (distance <= 0) return;
  // Only what scrolling is short of, so no blank space shows.
  const short =
    main.scrollTop + distance - (main.scrollHeight - main.clientHeight);
  if (short > 0) element.style.marginBottom = `${Math.ceil(short)}px`;
  main.scrollBy({ top: distance, behavior: "smooth" });
}

/**
 * Keeps the box being typed in above a phone's keyboard, which covers the page
 * without shortening it. Blocks to keep in view are `[data-above-keyboard]`.
 */
export function useAboveKeyboard(
  root: RefObject<HTMLElement | null>,
  active: boolean,
) {
  useEffect(() => {
    const element = root.current;
    const viewport = window.visualViewport;
    if (!active || !element || !viewport) return;
    // Touch screens only: a mouse brings no keyboard up.
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    let timer = 0;

    const update = () => {
      window.clearTimeout(timer);
      // Waits for the keyboard, and the phone's own scrolling, to settle.
      timer = window.setTimeout(() => {
        // The keyboard has gone, and the extra room goes with it.
        if (window.innerHeight - viewport.height < 100) {
          element.style.marginBottom = "";
          return;
        }
        const field = document.activeElement;
        if (field?.matches("input, textarea") && element.contains(field)) {
          lift(element, field, viewport.offsetTop + viewport.height);
        }
      }, 150);
    };

    // Also when the form grows, such as "Type it in" or results appearing: not
    // every browser reports the focus of a box that has just appeared. This
    // runs once at the start too.
    const observer = new ResizeObserver(update);
    observer.observe(element);
    viewport.addEventListener("resize", update);
    element.addEventListener("focusin", update);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      viewport.removeEventListener("resize", update);
      element.removeEventListener("focusin", update);
      element.style.marginBottom = "";
    };
  }, [root, active]);
}
