// How often one person may make the app ask the outside sources, so nobody can
// use up everyone's share. Counted in this server's memory.
const WINDOW_MS = 60_000;

/** Per minute. */
export const LIMITS = {
  search: 30,
  runtimes: 60,
  details: 60,
};

const used = new Map<string, number[]>();

/** Counts this attempt, unless the person has had their share. */
export function allow(
  userId: string,
  kind: keyof typeof LIMITS,
  now = Date.now(),
) {
  const key = `${kind}:${userId}`;
  const recent = (used.get(key) ?? []).filter((at) => now - at < WINDOW_MS);
  const ok = recent.length < LIMITS[kind];
  if (ok) recent.push(now);
  used.set(key, recent);
  // Now and then, forget people who have gone quiet.
  if (used.size > 5000) {
    for (const [other, times] of used) {
      if (!times.some((at) => now - at < WINDOW_MS)) used.delete(other);
    }
  }
  return ok;
}
