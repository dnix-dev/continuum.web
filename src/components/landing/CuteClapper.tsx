/** The movie icon: a cheerful clapperboard whose clapper snaps shut. */
export function CuteClapper() {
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
          y="10.2"
          width="17"
          height="9.6"
          rx="3"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <g className="cute-clap-top">
          <rect x="3.5" y="5.6" width="17" height="3.6" rx="1.6" />
          <path
            d="M8 5.7l-1.4 3.3M12.6 5.7l-1.4 3.3M17.2 5.7l-1.4 3.3"
            strokeWidth="1.4"
          />
        </g>
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="9" cy="14.3" r="0.95" />
          <circle className="cute-tv-eye" cx="15" cy="14.3" r="0.95" />
        </g>
        <path d="M10.7 16.5q1.3 1.1 2.6 0" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
