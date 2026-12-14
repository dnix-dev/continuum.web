/** Step 3, "Tick off": a happy face that checks itself off, the tick drawing in. */
export function CuteChecks() {
  return (
    <svg
      className="cute-tv"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className="cute-tv-body">
        <circle
          cx="12"
          cy="12.6"
          r="8.2"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="9" cy="10.6" r="0.95" />
          <circle className="cute-tv-eye" cx="15" cy="10.6" r="0.95" />
        </g>
        <path d="M9.6 13.4q2.4 2.1 4.8 0" strokeWidth="1.4" />
      </g>
      <path
        className="cute-draw"
        pathLength="1"
        d="M15.2 4.6l2.4 2.4 4-4.4"
        strokeWidth="2"
      />
    </svg>
  );
}
