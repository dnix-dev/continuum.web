"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  ACCENT_KEY,
  ACCENTS,
  DARK_QUERY,
  MODE_KEY,
  MODES,
  type Accent,
  type Mode,
} from "@/lib/theme";

interface ThemeContextValue {
  mode: Mode;
  accent: Accent;
  /** The mode actually showing, with "system" resolved. */
  isDark: boolean;
  setMode: (mode: Mode) => void;
  setAccent: (accent: Accent) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStored<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  try {
    const value = localStorage.getItem(key) as T | null;
    return value && allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked; the choice then lasts until reload.
  }
}

function subscribeToDevice(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// False on the server and during hydration, true afterwards.
const useIsClient = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

export function ThemeProvider({ children }: { children: ReactNode }) {
  const isClient = useIsClient();
  const [chosenMode, setChosenMode] = useState<Mode | null>(null);
  const [chosenAccent, setChosenAccent] = useState<Accent | null>(null);
  const deviceDark = useSyncExternalStore(
    subscribeToDevice,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );

  const mode =
    chosenMode ?? (isClient ? readStored(MODE_KEY, MODES, "system") : "system");
  const accent =
    chosenAccent ??
    (isClient ? readStored(ACCENT_KEY, ACCENTS, "blue") : "blue");

  const isDark = mode === "dark" || (mode === "system" && deviceDark);

  useEffect(() => {
    // The inline script already set the attributes for the first paint.
    if (!isClient) return;
    document.documentElement.dataset.mode = isDark ? "dark" : "light";
    document.documentElement.dataset.accent = accent;
  }, [isClient, isDark, accent]);

  const setMode = (next: Mode) => {
    store(MODE_KEY, next);
    setChosenMode(next);
  };
  const setAccent = (next: Accent) => {
    store(ACCENT_KEY, next);
    setChosenAccent(next);
  };

  return (
    <ThemeContext value={{ mode, accent, isDark, setMode, setAccent }}>
      {children}
    </ThemeContext>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
