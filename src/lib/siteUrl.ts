// The site's address, with no slash at the end: the one set for sign-in, or the
// live site when none is set.
export const SITE_URL = (
  process.env.BETTER_AUTH_URL || "https://continuum.ndcls.dev"
).replace(/\/+$/, "");
