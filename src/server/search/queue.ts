export class QueueFull extends Error {
  constructor() {
    super("too many requests waiting");
  }
}

/**
 * Lets one request start every `gapMs`. A caller that would have to wait too
 * long is turned away at once, so the line can't grow without end.
 */
export function createQueue(gapMs: number) {
  let free = 0; // when the next request may start
  return async (maxWaitMs: number) => {
    const now = Date.now();
    const start = Math.max(now, free);
    if (start - now > maxWaitMs) throw new QueueFull();
    free = start + gapMs;
    if (start > now) {
      await new Promise((resolve) => setTimeout(resolve, start - now));
    }
  };
}
