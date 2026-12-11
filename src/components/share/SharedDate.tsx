"use client";

/** The day it was shared, on the viewer's own calendar. */
export function SharedDate({ at }: { at: number }) {
  return (
    // The server's day may differ from the viewer's; theirs replaces it.
    <time dateTime={new Date(at).toISOString()} suppressHydrationWarning>
      {new Date(at).toLocaleDateString("en-US", { dateStyle: "medium" })}
    </time>
  );
}
