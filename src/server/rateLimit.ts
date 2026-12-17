// How often one person, and one connection, may make the app ask the outside
// sources, so nobody can use up everyone's share, whether with one account or
// many. Counted in this server's memory.
const WINDOW_MS = 60_000;

/** Per minute, for one account. */
export const LIMITS = {
  search: 30,
  runtimes: 60,
  details: 60,
  restore: 10,
  /** Copying shared groups and hearting them: far above any real use. */
  import: 10,
  heart: 30,
  /** Checking a copied group against its creator, and answering what it finds. */
  sync: 10,
  /** Asking a source for a title's new episodes, chapters or films by hand. */
  titlecheck: 10,
  /** Rating Continuum: once is the use, so a few tries are plenty. */
  rating: 6,
};

/** An address may be a household or an office, so it gets several shares. */
export const PER_ADDRESS = 3;

const used = new Map<string, number[]>();

/** When each thing that asks a source was last done, newest last. */
const doneAt = new Map<string, number[]>();

/** A check by hand: this many in a row are free, then the wait starts. */
export const HAND_FREE = 3;
/** How long the checks above are counted over, and the wait once used up. */
export const HAND_WAIT_MS = 30_000;

/**
 * Whether something that asks a source may be done by hand now: the first few
 * presses are free; after that it must wait until the oldest of them is
 * `HAND_WAIT_MS` old. Only looks: `markDone` counts one, once it has worked.
 */
export function holdOf(
  key: string,
  now = Date.now(),
): { ok: true } | { ok: false; seconds: number } {
  const recent = (doneAt.get(key) ?? []).filter(
    (at) => now - at < HAND_WAIT_MS,
  );
  if (recent.length < HAND_FREE) return { ok: true };
  const oldest = recent[recent.length - HAND_FREE];
  return {
    ok: false,
    seconds: Math.ceil((HAND_WAIT_MS - (now - oldest)) / 1000),
  };
}

/** Counts one check that worked, so a failed one costs nobody a wait. */
export function markDone(key: string, now = Date.now()) {
  const recent = (doneAt.get(key) ?? []).filter(
    (at) => now - at < HAND_WAIT_MS,
  );
  recent.push(now);
  doneAt.set(key, recent);
  if (doneAt.size > 5000) {
    for (const [k, times] of doneAt) {
      if (now - times[times.length - 1] > 120_000) doneAt.delete(k);
    }
  }
}

const recentOf = (key: string, now: number) =>
  (used.get(key) ?? []).filter((at) => now - at < WINDOW_MS);

/** Counts this attempt, unless the account or address has had its share. */
export function allow(
  userId: string,
  kind: keyof typeof LIMITS,
  /** `null` when it can't be told; then only the account is limited. */
  address: string | null = null,
  now = Date.now(),
) {
  const shares = [{ key: `${kind}:user:${userId}`, max: LIMITS[kind] }];
  if (address) {
    shares.push({
      key: `${kind}:address:${address}`,
      max: LIMITS[kind] * PER_ADDRESS,
    });
  }
  const checked = shares.map((share) => ({
    ...share,
    recent: recentOf(share.key, now),
  }));
  const ok = checked.every(({ recent, max }) => recent.length < max);
  for (const { key, recent } of checked) {
    used.set(key, ok ? [...recent, now] : recent);
  }
  // Now and then, forget those who have gone quiet.
  if (used.size > 5000) {
    for (const key of used.keys()) {
      if (!recentOf(key, now).length) used.delete(key);
    }
  }
  return ok;
}
