"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Toast } from "./Toast";
import { EXIT_MS, type ToastInput, type ToastItem } from "./types";

interface ToastApi {
  /** Shows a toast and returns its id. The same text again restarts the first. */
  show: (input: ToastInput) => string;
  /** Changes a toast in place, e.g. loading to success, and restarts its timer. */
  update: (id: string, patch: Partial<ToastInput>) => void;
  /** Removes one from the code's side, without calling its `onClose`. */
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast() {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast needs a ToastProvider");
  return api;
}

let counter = 0;

/** How many show at once: fewer on a phone. The rest wait their turn. */
function useMaxVisible() {
  const [max, setMax] = useState(3);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const set = () => setMax(query.matches ? 2 : 3);
    set();
    query.addEventListener("change", set);
    return () => query.removeEventListener("change", set);
  }, []);
  return max;
}

/** Holds the toasts and draws them, bottom-centre on a desktop and full width on a phone. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [hidden, setHidden] = useState(false);
  const mirror = useRef<ToastItem[]>([]);
  const max = useMaxVisible();

  useEffect(() => {
    mirror.current = toasts;
  }, [toasts]);
  useEffect(() => {
    const onChange = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  const remove = useCallback(
    (id: string) => setToasts((list) => list.filter((one) => one.id !== id)),
    [],
  );
  const leave = useCallback(
    (id: string) => {
      setToasts((list) =>
        list.map((one) => (one.id === id ? { ...one, leaving: true } : one)),
      );
      // In case the exit animation never runs (hidden tab, reduced motion).
      setTimeout(() => remove(id), EXIT_MS + 120);
    },
    [remove],
  );

  const show = useCallback((input: ToastInput) => {
    const same = mirror.current.find(
      (one) =>
        !one.leaving &&
        (input.id
          ? one.id === input.id
          : one.variant === input.variant &&
            one.title === input.title &&
            one.description === input.description),
    );
    const id = same?.id ?? input.id ?? `toast-${++counter}`;
    setToasts((list) =>
      same
        ? list.map((one) =>
            one.id === id
              ? { ...one, ...input, id, stamp: one.stamp + 1 }
              : one,
          )
        : [...list, { ...input, id, stamp: 0 }],
    );
    return id;
  }, []);

  const update = useCallback((id: string, patch: Partial<ToastInput>) => {
    setToasts((list) =>
      list.map((one) =>
        one.id === id ? { ...one, ...patch, stamp: one.stamp + 1 } : one,
      ),
    );
  }, []);

  const api = useMemo(
    () => ({ show, update, dismiss: leave }),
    [show, update, leave],
  );

  const close = (id: string) => {
    mirror.current.find((one) => one.id === id)?.onClose?.();
    leave(id);
  };

  // The oldest show first; later ones wait. Newest nearest the bottom edge.
  const visible = toasts.slice(0, max).toReversed();

  return (
    <ToastContext value={api}>
      {children}
      <section
        aria-label="Notifications"
        onKeyDown={(event) => {
          if (event.key === "Escape") toasts.forEach((one) => close(one.id));
        }}
        className="pointer-events-none fixed inset-x-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex flex-col-reverse items-stretch gap-2.5 sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2 sm:items-center"
      >
        {visible.map((toast) => (
          <Toast
            key={toast.id}
            toast={toast}
            hidden={hidden}
            onClose={close}
            onRemove={remove}
          />
        ))}
      </section>
    </ToastContext>
  );
}
