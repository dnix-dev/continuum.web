"use client";

import type { MediaType } from "@/types/media";
import { createContext, useContext, useState, type ReactNode } from "react";

export type View =
  | { name: "home" }
  /** Every title; `type` starts it filtered to one type. */
  | { name: "library"; type?: MediaType }
  | { name: "categories" }
  | { name: "monthly" }
  /**
   * The Add screen. `groupId`: titles added from here join that group.
   * `query`: words to start searching for.
   */
  | { name: "search"; groupId?: string; query?: string }
  | { name: "group"; id: string }
  | { name: "media"; id: string }
  | { name: "settings" };

interface ViewContextValue {
  view: View;
  showView: (view: View) => void;
}

const ViewContext = createContext<ViewContextValue | null>(null);

export function ViewProvider({ children }: { children: ReactNode }) {
  const [view, showView] = useState<View>({ name: "home" });

  return <ViewContext value={{ view, showView }}>{children}</ViewContext>;
}

export function useView() {
  const context = useContext(ViewContext);
  if (!context) throw new Error("useView must be used inside ViewProvider");
  return context;
}
