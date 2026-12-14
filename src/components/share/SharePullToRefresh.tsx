"use client";

import { useRef, type ReactNode } from "react";
import { PullToRefresh } from "@/components/layout/PullToRefresh";

/**
 * Pull a shared group's page down from the top to reload it, as in the app.
 * This page scrolls the whole document rather than a box of its own, so the
 * document is what is watched. Like the app, only on an installed touch screen.
 */
export function SharePullToRefresh({ children }: { children: ReactNode }) {
  // Set on the first render in the browser, before the pull effect reads it.
  const page = useRef<HTMLElement | null>(
    typeof document === "undefined" ? null : document.documentElement,
  );
  const content = useRef<HTMLDivElement>(null);
  return (
    <div className="relative">
      <PullToRefresh scrollRef={page} contentRef={content} />
      <div ref={content}>{children}</div>
    </div>
  );
}
