/** Tells the server the list or grid choice, so a page it draws first shows that one. */
export const SHARED_LAYOUT_COOKIE = "continuum-layout";

/** Remembers the choice for the server's next first paint. */
export const rememberLayout = (layout: string) => {
  document.cookie = `${SHARED_LAYOUT_COOKIE}=${layout}; path=/; max-age=31536000; samesite=lax`;
};
