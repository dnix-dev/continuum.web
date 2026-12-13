/** "Pick up where you left off": a smiling bookmark swinging from its top. */
export function CuteBookmark() {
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
      <g className="cute-swing">
        <path
          d="M7.2 3.6h9.6a1.8 1.8 0 011.8 1.8V21l-6.6-4.4L5.4 21V5.4a1.8 1.8 0 011.8-1.8z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="9.6" cy="9.4" r="1" />
          <circle className="cute-tv-eye" cx="14.4" cy="9.4" r="1" />
        </g>
        <path d="M9.9 12.4q2.1 1.8 4.2 0" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
