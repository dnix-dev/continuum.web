import { useEffect, useState } from "react";
import { fetchChapterCount } from "@/app/app/actions";
import { MAX_ENTRIES } from "@/lib/customMedia";

/**
 * The two numbers asked for before a comic or novel is added: how many
 * chapters are out, filled in from the source, and the last one read.
 */
export function useChapterFields(resultId: string) {
  // `undefined` while the source is being asked.
  const [value, setValue] = useState<string>();
  // `undefined` until it answers, `null` if it couldn't be asked.
  const [count, setCount] = useState<number | null>();
  const [touched, setTouched] = useState(false);
  const [read, setRead] = useState("");
  // Set while a total far from the source's is being checked with the user.
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let current = true;
    void fetchChapterCount(resultId)
      .catch(() => null)
      .then((found) => {
        if (!current) return;
        setCount(found);
        setValue(found ? String(found) : "");
      });
    return () => {
      current = false;
    };
  }, [resultId]);

  const number = Number(value);
  const valid =
    /^\d+$/.test(value ?? "") && number >= 1 && number <= MAX_ENTRIES;
  // Empty means nothing read yet.
  const readValid =
    read === "" || (/^\d+$/.test(read) && (!valid || Number(read) <= number));
  const step = (by: number) => {
    const next = Math.min(MAX_ENTRIES, Math.max(1, (valid ? number : 0) + by));
    setValue(String(next));
    setTouched(true);
  };

  // Lower than the source's hides chapters; far higher is likely a typo.
  const unusual = Boolean(
    valid &&
    count &&
    (number < count || (number > count + 20 && number > count * 1.1)),
  );

  return {
    unusual,
    confirming,
    setConfirming,
    value,
    setValue,
    count,
    touched,
    setTouched,
    read,
    setRead,
    number,
    valid,
    readValid,
    step,
    error:
      value && /^\d+$/.test(value) && number > MAX_ENTRIES
        ? `Enter a number from 1 to ${MAX_ENTRIES}.`
        : "Enter 1 or more chapters.",
    /** What is handed to whoever adds the title. */
    answer: [number, Number(read) || undefined] as const,
  };
}

export type ChapterFields = ReturnType<typeof useChapterFields>;
