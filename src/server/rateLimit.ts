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
  sync: 20,
};

/** An address may be a household or an office, so it gets several shares. */
export const PER_ADDRESS = 3;

const used = new Map<string, number[]>();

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
