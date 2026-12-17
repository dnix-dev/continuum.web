/** Opening a season or range of chapters from outside it, and going to it. */
export const OPEN_GROUP = "continuum:open-group";

const calm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where a jump lands: just under the top, smooth unless motion is reduced. */
export function scrollTo(element: HTMLElement) {
  element.scrollIntoView({
    behavior: calm() ? "auto" : "smooth",
    block: "start",
  });
}

/** Asks the group with this id to open itself and bring itself into view. */
export function openGroup(id: string) {
  window.dispatchEvent(new CustomEvent(OPEN_GROUP, { detail: id }));
}

/** The row or card of one entry, shown briefly so the eye finds it. */
export function showEntry(entryId: string) {
  const element = document.querySelector<HTMLElement>(
    `[data-entry-id="${CSS.escape(entryId)}"]`,
  );
  if (!element) return;
  scrollTo(element);
  element
    .querySelector<HTMLElement>("button, a")
    ?.focus({ preventScroll: true });
  if (!calm()) {
    element.animate(
      [
        { boxShadow: "0 0 0 3px var(--ring)" },
        { boxShadow: "0 0 0 3px transparent" },
      ],
      { duration: 1200, easing: "ease-out" },
    );
  }
}
