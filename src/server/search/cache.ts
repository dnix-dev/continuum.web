// Answers from the sources, remembered for a few minutes so the same question
// isn't asked twice. Held in this server's memory and shared by everyone, so
// only what a source says belongs here, never anything about a user.
const KEEP_MS = 10 * 60_000;
const SIZE = 500;

const answers = new Map<string, { at: number; value: Promise<unknown> }>();

/** Asking again while the first is still on its way shares that request. */
export function cached<T>(key: string, ask: () => Promise<T>): Promise<T> {
  const hit = answers.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.value as Promise<T>;

  const value = ask();
  answers.delete(key); // back to the end of the queue
  answers.set(key, { at: Date.now(), value });
  // The oldest goes first.
  if (answers.size > SIZE) answers.delete(answers.keys().next().value!);
  // A failure isn't an answer, so the next asking tries again.
  value.catch(() => {
    if (answers.get(key)?.value === value) answers.delete(key);
  });
  return value;
}
