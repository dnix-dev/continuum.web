/** "Sign in on any device": a smiling cloud floating gently. */
export function CuteCloud() {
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
      <g className="cute-float">
        <path
          d="M7.4 18.6a4.6 4.6 0 01-.7-9.1 5.8 5.8 0 0111.1 1.4 3.9 3.9 0 01-.6 7.7z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="9.8" cy="13" r="1" />
          <circle className="cute-tv-eye" cx="14.2" cy="13" r="1" />
        </g>
        <path d="M10.4 15.4q1.6 1.4 3.2 0" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
