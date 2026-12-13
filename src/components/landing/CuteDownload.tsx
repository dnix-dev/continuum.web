/** "Watching or reading downloads?": a happy tray catching a bobbing arrow. */
export function CuteDownload() {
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
          y="11.6"
          width="17"
          height="9"
          rx="3.2"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="9.2" cy="15.4" r="0.95" />
          <circle className="cute-tv-eye" cx="14.8" cy="15.4" r="0.95" />
        </g>
        <path d="M10.7 17.6q1.3 1.1 2.6 0" strokeWidth="1.4" />
      </g>
      <g className="cute-arrow">
        <path d="M12 2.8v6.8M8.6 6.6L12 10l3.4-3.4" />
      </g>
    </svg>
  );
}
