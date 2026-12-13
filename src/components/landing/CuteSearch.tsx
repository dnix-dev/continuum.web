/** Step 1, "Search a title": a magnifier with a smiling lens that peeks around. */
export function CuteSearch() {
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
      <g className="cute-lens">
        <circle
          cx="10.4"
          cy="10.4"
          r="6.6"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="8.2" cy="9.6" r="0.95" />
          <circle className="cute-tv-eye" cx="12.6" cy="9.6" r="0.95" />
        </g>
        <path d="M8.6 12.4q1.8 1.5 3.6 0" strokeWidth="1.4" />
        <path d="M15.4 15.4L20.6 20.6" strokeWidth="2.4" />
      </g>
    </svg>
  );
}
