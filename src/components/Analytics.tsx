"use client";

import { Analytics as VisitCounts } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** The address that is reported, with nothing private left in it. */
function withoutPrivate<Event extends { url: string }>(event: Event): Event {
  const url = new URL(event.url, window.location.origin);
  // A shared group's link is its key, and a search can hold an email.
  url.pathname = url.pathname.replace(/^\/share\/.+/, "/share/[token]");
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}

/** Visit counts and page speed, from Vercel. */
export function Analytics() {
  // The development scripts come from another site, which the security policy
  // blocks. A built app loads them from its own address.
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <VisitCounts beforeSend={withoutPrivate} />
      <SpeedInsights beforeSend={withoutPrivate} />
    </>
  );
}
