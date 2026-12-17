"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { wordOf } from "./ratingWords";

const PATH =
  "M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z";

function Star({ on, size }: { on: boolean; size: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      strokeWidth="1.7"
      strokeLinejoin="round"
      className={cn(
        "transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
        on
          ? "fill-accent stroke-accent"
          : "fill-transparent stroke-(--accent-line)",
      )}
    >
      <path d={PATH} />
    </svg>
  );
}

/** Five stars that only show a rating: no one can press them. */
export function StarsRead({
  value,
  size = 18,
}: {
  value: number;
  size?: number;
}) {
  return (
    <span aria-hidden="true" className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} on={n <= value} size={size} />
      ))}
    </span>
  );
}

/**
 * Five stars to choose from, one group for the keyboard: Tab reaches it once,
 * the arrows change the rating, Home and End go to the ends. Pointing at a star
 * shows how it would look; only pressing it chooses.
 */
export function RatingStars({
  value,
  onChange,
  autoFocus = false,
}: {
  value?: number;
  onChange: (next: number) => void;
  autoFocus?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = hover ?? value ?? 0;

  const choose = (to: number) => {
    const next = Math.min(5, Math.max(1, to));
    onChange(next);
    buttons.current[next - 1]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const now = value ?? 0;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") choose(now + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown")
      choose(now - 1);
    else if (event.key === "Home") choose(1);
    else if (event.key === "End") choose(5);
    else return;
    event.preventDefault();
  };

  return (
    <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-4">
      <div
        role="radiogroup"
        aria-label="Your rating of Continuum"
        onKeyDown={onKeyDown}
        onPointerLeave={() => setHover(null)}
        className="flex w-full justify-between sm:w-auto sm:justify-start sm:gap-1.5"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            ref={(element) => {
              buttons.current[n - 1] = element;
            }}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} of 5, ${wordOf(n)}`}
            tabIndex={(value ? value === n : n === 1) ? 0 : -1}
            autoFocus={autoFocus && (value ? value === n : n === 1)}
            onClick={() => onChange(n)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setHover(n);
            }}
            className="flex size-[52px] cursor-pointer items-center justify-center rounded-[14px] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:size-11"
          >
            <Star on={n <= shown} size={32} />
          </button>
        ))}
      </div>
      <p className="text-[14px] text-secondary" aria-hidden="true">
        {shown ? (
          <>
            <strong className="font-bold text-primary">{wordOf(shown)}</strong>{" "}
            {shown} of 5
          </>
        ) : (
          "Tap a star to rate"
        )}
      </p>
    </div>
  );
}
