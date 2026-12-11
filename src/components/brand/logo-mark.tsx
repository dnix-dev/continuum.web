import { useId } from "react";
import { cn } from "@/lib/cn";

// The mark is a ring open on the right, with a pin where it ends and a faint
// dotted path ahead of it: where you left off, and where you continue.
// Numbers are on a 64 x 64 grid.
const ARC = "M42.61 21.39A15 15 0 1 0 42.61 42.61";
const AHEAD = "M42.61 21.39A15 15 0 0 1 42.61 42.61";

/** The dotted path is too fine to see below this size. */
const SHOW_PATH_FROM = 28;

/**
 * The Continuum mark. "tile" is a rounded square in the accent colour with the
 * mark in the accent's own text colour; "mark" is the mark alone, in the
 * surrounding text colour.
 */
export function LogoMark({
  size = 32,
  variant = "tile",
  className,
  title,
}: {
  size?: number;
  variant?: "tile" | "mark";
  className?: string;
  /** Read out by screen readers; without it the mark is hidden from them. */
  title?: string;
}) {
  // One of each per mark, so several logos on a page never share an id.
  const id = useId().replace(/:/g, "");
  const cut = `logo-cut-${id}`;
  const shade = `logo-shade-${id}`;
  const tile = variant === "tile";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn(
        "shrink-0",
        // The tile's mark takes the accent's text colour, which is picked for
        // contrast, so it stays readable on any accent.
        tile ? "text-on-accent" : "text-current",
        className,
      )}
    >
      <defs>
        {/* The mask must cover the whole grid, or it clips the thick stroke. */}
        <mask
          id={cut}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="64"
          height="64"
        >
          <rect width="64" height="64" fill="#fff" />
          <circle cx="42.61" cy="42.61" r="8.4" fill="#000" />
        </mask>
        {tile && (
          <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#000" stopOpacity="0.1" />
          </linearGradient>
        )}
      </defs>
      {tile && (
        <>
          <rect width="64" height="64" rx="14.4" className="fill-accent" />
          <rect width="64" height="64" rx="14.4" fill={`url(#${shade})`} />
        </>
      )}
      {/* Shifted left a little so the ring looks centred, as the opening is on the right. */}
      <g transform="translate(-1.5 0)">
        {size >= SHOW_PATH_FROM && (
          <path
            d={AHEAD}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="0.1 5"
          />
        )}
        <path
          d={ARC}
          fill="none"
          stroke="currentColor"
          strokeWidth="6.4"
          strokeLinecap="round"
          mask={`url(#${cut})`}
        />
        <circle cx="42.61" cy="42.61" r="5.2" fill="currentColor" />
      </g>
    </svg>
  );
}
