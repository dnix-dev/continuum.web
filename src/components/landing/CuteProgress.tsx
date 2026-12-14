/** "Track your progress": a smiling ring that fills itself in, again and again. */
export function CuteProgress() {
  return (
    <svg
      className="cute-tv"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="8.6"
        fill="currentColor"
        fillOpacity="0.14"
        strokeOpacity="0.28"
      />
      <circle
        className="cute-ring"
        cx="12"
        cy="12"
        r="8.6"
        pathLength="1"
        transform="rotate(-90 12 12)"
      />
      <g fill="currentColor" stroke="none">
        <circle className="cute-tv-eye" cx="9.4" cy="10.8" r="1" />
        <circle className="cute-tv-eye" cx="14.6" cy="10.8" r="1" />
      </g>
      <path d="M9.6 14q2.4 2.1 4.8 0" strokeWidth="1.5" />
    </svg>
  );
}
