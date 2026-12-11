"use client";

import { useEffect, useState, type FormEvent } from "react";
import { fetchChapterCount } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { MAX_ENTRIES } from "@/lib/customMedia";

/**
 * Asks how many chapters there are before adding a comic or novel, with the
 * source's count filled in.
 */
export function ChapterPrompt({
  resultId,
  title,
  adding,
  onAdd,
  onCancel,
}: {
  resultId: string;
  title: string;
  adding: boolean;
  onAdd: (chapters: number) => void;
  onCancel: () => void;
}) {
  // `undefined` while the source is being asked.
  const [value, setValue] = useState<string>();
  const [hint, setHint] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    void fetchChapterCount(resultId)
      .catch(() => null)
      .then((count) => {
        if (!current) return;
        setValue(count ? String(count) : "");
        setHint(
          count
            ? "From MangaUpdates, and it can be off. Change it if you know better."
            : count === 0
              ? "MangaUpdates doesn't say how many. Enter the latest chapter."
              : "Couldn't get the count. Enter the latest chapter, or try later.",
        );
      });
    return () => {
      current = false;
    };
  }, [resultId]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const chapters = Number(value);
    if (!/^\d+$/.test(value ?? "") || chapters < 1 || chapters > MAX_ENTRIES) {
      return setError(`Enter a number from 1 to ${MAX_ENTRIES}.`);
    }
    setError("");
    onAdd(chapters);
  };

  if (value === undefined) {
    return (
      <div role="status" aria-label="Getting the chapter count">
        <Skeleton className="h-11 rounded-md" />
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onCancel()}
      aria-label={`Chapters: ${title}`}
      className="flex flex-col gap-2"
    >
      <Field
        label="How many chapters so far?"
        inputMode="numeric"
        autoFocus
        value={value}
        onChange={(event) => setValue(event.target.value.trim())}
        error={error}
      />
      <p className="text-caption text-secondary">{hint}</p>
      {/* In a narrow grid card the buttons stack, Add on top, each on one line;
          with room (a list row) they sit side by side at the right. */}
      <div className="flex flex-col-reverse gap-2 @[24rem]:flex-row @[24rem]:justify-end">
        <Button
          variant="secondary"
          disabled={adding}
          onClick={onCancel}
          className="w-full justify-center whitespace-nowrap @[24rem]:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={adding}
          className="w-full justify-center whitespace-nowrap @[24rem]:w-auto"
        >
          {adding ? "Adding…" : "Add to library"}
        </Button>
      </div>
    </form>
  );
}
