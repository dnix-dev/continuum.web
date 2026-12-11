"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const POSTER_COUNT = 5;

/**
 * A title's artwork. Where there is none, or it won't load, a placeholder: a
 * gradient picked from the id, plus the initial.
 */
export function Poster({
  id,
  title,
  src,
  eager,
  className,
  fallback,
}: {
  id: string;
  title: string;
  /** Artwork from the source, when there is any. */
  src?: string;
  /** Load at once, for artwork that is always on screen (no late pop-in). */
  eager?: boolean;
  className?: string;
  /** Drawn instead of the placeholder; `null` for nothing at all. */
  fallback?: ReactNode;
}) {
  // The address that failed, so a new one gets its own try.
  const [failed, setFailed] = useState<string>();
  const sum = [...id].reduce((total, char) => total + char.charCodeAt(0), 0);
  const initial = title.replace(/^The /, "").charAt(0);

  if (src && failed !== src) {
    return (
      // Sources serve small sizes already; no resizing of our own is wanted.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        // It may have failed before the page was ready to hear of it.
        ref={(img) => {
          if (img?.complete && !img.naturalWidth) setFailed(src);
        }}
        onError={() => setFailed(src)}
        src={src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        className={cn(
          "aspect-2/3 w-8 shrink-0 rounded-sm bg-selected object-cover",
          className,
        )}
      />
    );
  }

  if (fallback !== undefined) return fallback;

  return (
    <span
      aria-hidden="true"
      style={{ background: `var(--poster-${(sum % POSTER_COUNT) + 1})` }}
      className={cn(
        "inline-flex aspect-2/3 w-8 shrink-0 items-center justify-center rounded-sm text-body font-semibold text-(--on-poster)",
        className,
      )}
    >
      {initial}
    </span>
  );
}
