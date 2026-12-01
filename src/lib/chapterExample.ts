const PER_RANGE = 100;
const READ_SHARE = 0.705; // part way through, for the example

/** An example of being part way through a comic with this many chapters. */
export function chapterExample(total: number) {
  const read = Math.max(1, Math.min(total - 1, Math.floor(total * READ_SHARE)));
  const next = read + 1;
  // The range being read, and the finished one before it.
  const current = Math.floor((next - 1) / PER_RANGE);
  const ranges = [current - 1, current]
    .filter((index) => index >= 0)
    .map((index) => {
      const first = index * PER_RANGE + 1;
      const last = Math.min(total, first + PER_RANGE - 1);
      return {
        title: `Chapters ${first}–${last}`,
        read: Math.max(0, Math.min(read, last) - first + 1),
        size: last - first + 1,
      };
    });
  return { next, ranges };
}
