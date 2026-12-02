"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { TrendingTitle } from "@/lib/landingData";

// The dashboard's code is fetched only once this is near the screen, so the
// first screen of the page doesn't wait for it. Not drawn on the server: it is
// only a picture of the app, and far below the fold.
const AppPreview = dynamic(
  () => import("./AppPreview").then((module) => module.AppPreview),
  { ssr: false },
);

/** A frame the size of the picture, so the page doesn't jump when it arrives. */
function Frame({ children }: { children?: React.ReactNode }) {
  return (
    <div className="mx-auto h-[640px] w-full max-w-[1160px] overflow-hidden rounded-lg border border-border bg-bg shadow-card">
      {children}
    </div>
  );
}

export function LazyAppPreview({ titles }: { titles: TrendingTitle[] }) {
  const holder = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = holder.current;
    if (!element) return;
    // Without observers (old browsers) it simply loads, a moment later.
    if (!("IntersectionObserver" in window)) {
      const timer = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(timer);
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        watcher.disconnect();
      },
      // A screen or so early, so it is ready as it comes into view.
      { rootMargin: "800px 0px" },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={holder} className="w-full">
      {near ? (
        <AppPreview titles={titles} />
      ) : (
        <Frame>
          <span className="sr-only">
            The Continuum dashboard, shown when you scroll here.
          </span>
        </Frame>
      )}
    </div>
  );
}
