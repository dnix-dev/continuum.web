import { useEffect, type RefObject } from "react";
import { flushSync } from "react-dom";
import { OPEN_AUTH, type AuthTab } from "./openAuth";

/**
 * Switches the card to the asked-for tab, scrolls to it and starts in its first
 * box.
 */
export function useOpenAuth(
  card: RefObject<HTMLElement | null>,
  show: (tab: AuthTab) => void,
) {
  useEffect(() => {
    const open = (event: Event) => {
      const tab = (event as CustomEvent<AuthTab>).detail;
      // Drawn at once, so its box can be focused within the same tap.
      flushSync(() => show(tab));
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.current?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
      const first = tab === "sign-up" ? "name" : "email";
      card.current
        ?.querySelector<HTMLInputElement>(`input[name='${first}']`)
        ?.focus({ preventScroll: true });
    };
    window.addEventListener(OPEN_AUTH, open);
    return () => window.removeEventListener(OPEN_AUTH, open);
  }, [card, show]);
}
