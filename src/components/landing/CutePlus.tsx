/** Step 2, "Add it": a cheerful card with a plus badge that pops and turns. */
export function CutePlus() {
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
        <rect
          x="3.5"
          y="5.2"
          width="14"
          height="15.4"
          rx="3.6"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="7.9" cy="11.4" r="0.95" />
          <circle className="cute-tv-eye" cx="13.1" cy="11.4" r="0.95" />
        </g>
        <path d="M8.9 14.2q1.6 1.4 3.2 0" strokeWidth="1.4" />
      </g>
      <g className="cute-plus">
        <circle
          cx="18.2"
          cy="6.4"
          r="4.4"
          fill="var(--surface)"
          strokeWidth="1.6"
        />
        <path d="M18.2 4.2v4.4M16 6.4h4.4" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
