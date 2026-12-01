// Answers from the sources, remembered for an hour so the same question isn't
// asked twice. Held in this server's memory and shared by everyone, so only
// what a source says belongs here, never anything about a user.
const KEEP_MS = 60 * 60_000;

type Store = Map<string, { at: number; value: Promise<unknown> }>;

// Running times are tiny and many; they have their own room so they don't push
// searches out. A search or a title is some tens of kilobytes at most.
const answers = { store: new Map() as Store, size: 1500 };
const numbers = { store: new Map() as Store, size: 20_000 };

/** Asking again while the first is still on its way shares that request. */
export function cached<T>(key: string, ask: () => Promise<T>): Promise<T> {
  const { store, size } = key.startsWith("tmdb:runtime:") ? numbers : answers;
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.value as Promise<T>;

  const value = ask();
  store.delete(key); // back to the end of the queue
  store.set(key, { at: Date.now(), value });
  // The oldest goes first.
  if (store.size > size) store.delete(store.keys().next().value!);
  // A failure isn't an answer, so the next asking tries again.
  value.catch(() => {
    if (store.get(key)?.value === value) store.delete(key);
  });
  return value;
}
