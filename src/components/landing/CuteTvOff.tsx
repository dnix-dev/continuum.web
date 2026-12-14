/**
 * "Removed from your streaming service": a sleepy TV, its screen gone dark,
 * with a little badge that pops up to say your place is saved.
 */
export function CuteTvOff() {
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
        <path className="cute-tv-ant cute-tv-ant-l" d="M12 7.2L8.2 3.6" />
        <path className="cute-tv-ant cute-tv-ant-r" d="M12 7.2L15.8 3.6" />
        <rect x="3" y="7.2" width="18" height="12" rx="4" />
        <rect
          className="cute-tv-screen"
          x="5.6"
          y="9.6"
          width="10.6"
          height="7.2"
          rx="2.4"
          fill="currentColor"
          stroke="none"
        />
        {/* Sleepy eyes and a small mouth. */}
        <path d="M8 12.6q1 .9 2 0M11.6 12.6q1 .9 2 0" strokeWidth="1.4" />
        <path d="M10 15.2h2.2" strokeWidth="1.4" />
        <path d="M7.4 19.2v1.6M16.6 19.2v1.6" />
      </g>
      <g className="cute-badge">
        <circle
          cx="18.8"
          cy="18.4"
          r="4.7"
          fill="var(--surface)"
          strokeWidth="1.6"
        />
        <path d="M16.6 18.5l1.7 1.7 3.1-3.3" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
