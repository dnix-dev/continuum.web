import { useCallback, useSyncExternalStore } from "react";

const key = (itemId: string) => `continuum-checked:${itemId}`;
const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
};

/**
 * When this device last asked the source about a title, in ms, or `undefined`.
 * Kept in the browser, so it says nothing about checks made elsewhere. The
 * second value records a check that has just finished.
 */
export function useLastChecked(itemId: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key(itemId));
      } catch {
        return null;
      }
    },
    () => null,
  );
  const mark = useCallback(() => {
    try {
      localStorage.setItem(key(itemId), String(Date.now()));
    } catch {
      // Without storage the tooltip simply leaves the line out.
    }
    listeners.forEach((listener) => listener());
  }, [itemId]);
  const at = raw ? Number(raw) : NaN;
  return [Number.isFinite(at) ? at : undefined, mark] as const;
}
