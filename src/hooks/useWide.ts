import { useSyncExternalStore } from "react";

const QUERY = "(min-width: 720px)";

/** Whether the screen is 720px wide or more: where panels open in place. */
export function useWide() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
}
