/** The reading icon: a cheerful open book that flips a page and bobs its bookmark. */
export function CuteBook() {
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
        <path
          d="M12 7.4C10.2 6 7.6 5.5 4.5 5.5v11.8c3.1 0 5.7.5 7.5 2 1.8-1.5 4.4-2 7.5-2V5.5c-3.1 0-5.7.5-7.5 1.9z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path
          className="cute-book-page"
          d="M12 7.6c1.6-1.2 3.4-1.7 5.6-1.8v11.3c-2.2.1-4 .6-5.6 1.8z"
          strokeWidth="1.2"
        />
        <g fill="currentColor" stroke="none">
          <circle className="cute-tv-eye" cx="9.2" cy="11.4" r="0.95" />
          <circle className="cute-tv-eye" cx="14.8" cy="11.4" r="0.95" />
          <path className="cute-book-mark" d="M16.2 5.6v4.2l1.2-1 1.2 1V5.5z" />
        </g>
        <path d="M10.7 13.6q1.3 1.1 2.6 0" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
