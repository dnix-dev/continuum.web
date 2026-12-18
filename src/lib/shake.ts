/**
 * A short side-to-side shake of a panel that refused to close. With "reduce
 * motion" on it blinks instead, which says the same without the movement.
 * Played on the element's own animation timeline, so no state or class is left
 * behind and it can be played again at once.
 */
export function shake(element: HTMLElement | null | undefined) {
  if (!element || typeof element.animate !== "function") return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) {
    element.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], {
      duration: 240,
      easing: "ease-out",
    });
    return;
  }
  const at = (x: number) => ({ transform: `translateX(${x}px)` });
  element.animate([at(0), at(-9), at(8), at(-6), at(4), at(-2), at(0)], {
    duration: 360,
    easing: "ease-out",
  });
}
