"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { hashToView, viewToHash } from "@/lib/viewUrl";
import type { MediaType } from "@/types/media";

export type View =
  | { name: "home" }
  /**
   * Every title; `type` starts it filtered to one type, `group` to one group
   * (or "any" for titles in a group).
   */
  | {
      name: "library";
      type?: MediaType;
      group?: string;
      sort?: "added" | "updated";
    }
  | { name: "categories" }
  | { name: "monthly" }
  /**
   * The Add screen. `groupId`: titles added from here join that group.
   * `collectionId`: films added from here join that collection.
   * `newGroup`: a group of this name, made when the first title is added.
   * `query`: words to start searching for.
   */
  | {
      name: "search";
      groupId?: string;
      newGroup?: string;
      collectionId?: string;
      query?: string;
    }
  | { name: "group"; id: string }
  /** The group the title was opened from, if any: the screen Back goes to. */
  | { name: "media"; id: string; from?: string }
  | { name: "settings" };

interface ViewContextValue {
  view: View;
  /** Goes to a screen, as a step Back can return from. */
  showView: (view: View) => void;
  /** Goes to a screen in place of this one, for fixing a bad address. */
  replaceView: (view: View) => void;
}

const ViewContext = createContext<ViewContextValue | null>(null);

const CHANGED = "continuum-view-change";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The screen is kept in the address, so a reload stays on it and Back works. */
function UrlViewProvider({ children }: { children: ReactNode }) {
  // The text is what is watched: it stays equal until the address changes.
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  const view = useMemo(() => hashToView(hash), [hash]);

  const go = (next: View, replace: boolean) => {
    const target = viewToHash(next);
    if (target === window.location.hash) return;
    const address = target || window.location.pathname + window.location.search;
    if (replace) window.history.replaceState(null, "", address);
    else window.history.pushState(null, "", address);
    window.dispatchEvent(new Event(CHANGED));
  };

  return (
    <ViewContext
      value={{
        view,
        showView: (next) => go(next, false),
        replaceView: (next) => go(next, true),
      }}
    >
      {children}
    </ViewContext>
  );
}

/** The screen is only remembered in memory: for pictures of the app. */
function StateViewProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>({ name: "home" });
  return (
    <ViewContext value={{ view, showView: setView, replaceView: setView }}>
      {children}
    </ViewContext>
  );
}

export function ViewProvider({
  syncUrl = false,
  children,
}: {
  /** Keep the screen in the address (the app); otherwise only in memory. */
  syncUrl?: boolean;
  children: ReactNode;
}) {
  return syncUrl ? (
    <UrlViewProvider>{children}</UrlViewProvider>
  ) : (
    <StateViewProvider>{children}</StateViewProvider>
  );
}

export function useView() {
  const context = useContext(ViewContext);
  if (!context) throw new Error("useView must be used inside ViewProvider");
  return context;
}
