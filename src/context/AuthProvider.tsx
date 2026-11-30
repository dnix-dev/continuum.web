"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { User } from "@/types/media";

// Fake login for the UI stage. Lasts until the browser tab closes.
const KEY = "continuum-user";
const listeners = new Set<() => void>();
let memory: string | null = null; // Used when storage is blocked.

function read() {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return memory;
  }
}

function write(value: string | null) {
  memory = value;
  try {
    if (value) sessionStorage.setItem(KEY, value);
    else sessionStorage.removeItem(KEY);
  } catch {
    // `memory` keeps the login until reload.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface AuthContextValue {
  /** `undefined` until the browser has been checked, `null` when logged out. */
  user: User | null | undefined;
  signIn: (user: User) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const signIn = (user: User) => write(JSON.stringify(user));
const signOut = () => write(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, () => undefined);
  const user = useMemo(
    () => (raw ? (JSON.parse(raw) as User) : raw === null ? null : undefined),
    [raw],
  );

  return (
    <AuthContext value={{ user, signIn, signOut }}>{children}</AuthContext>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
