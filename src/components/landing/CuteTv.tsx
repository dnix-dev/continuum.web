/**
 * A small cheerful TV that loops on its own, like a gif: it hops, its
 * antennae wiggle, its screen glows and its eyes blink. Drawn in the accent
 * colour, so it follows the theme. Still when the visitor prefers less motion
 * (see `.cute-tv` in globals.css).
 */
export function CuteTv() {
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
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="9.2" cy="12.4" r="0.95" />
          <circle className="cute-tv-eye" cx="12.6" cy="12.4" r="0.95" />
          <circle cx="18.7" cy="11.6" r="0.8" />
          <circle cx="18.7" cy="14.8" r="0.8" />
        </g>
        <path d="M10 14.7q1.1 1 2.2 0" strokeWidth="1.4" />
        <path d="M7.4 19.2v1.6M16.6 19.2v1.6" />
      </g>
    </svg>
  );
}
