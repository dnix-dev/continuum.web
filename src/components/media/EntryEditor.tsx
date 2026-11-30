"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { defaultEntryTitle, entryNoun } from "@/lib/customMedia";
import { isMovieType } from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";

/** Replaces a row while it is being renamed. */
export function EntryEditor({
  type,
  entry,
  onSave,
  onClose,
}: {
  type: MediaType;
  entry: Entry;
  onSave: (title: string) => void;
  onClose: () => void;
}) {
  const movie = isMovieType(type);
  // Clearing a movie keeps its name; clearing an episode goes back to its number.
  const fallback = movie
    ? entry.title
    : defaultEntryTitle(type, entry.number ?? 1);
  const name = movie ? "movie" : `${entryNoun(type)} ${entry.number}`;
  const [title, setTitle] = useState(
    !movie && entry.title === fallback ? "" : entry.title,
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(title.trim() || fallback);
    onClose();
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label={`Rename ${name}`}
      className="my-1 flex flex-col gap-3 rounded-md bg-hover p-3"
    >
      <Field
        label={`Title of ${name}`}
        placeholder={fallback}
        maxLength={160}
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
