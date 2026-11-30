import { useSyncExternalStore } from "react";

const subscribe = (changed: () => void) => {
  const viewport = window.visualViewport;
  viewport?.addEventListener("resize", changed);
  return () => viewport?.removeEventListener("resize", changed);
};

/**
 * The height you can actually see, which shrinks when a phone's keyboard opens.
 * CSS units such as `dvh` ignore the keyboard.
 */
export const useVisibleHeight = () =>
  useSyncExternalStore(
    subscribe,
    () => window.visualViewport?.height,
    () => undefined,
  );
