"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { MAX_ENTRIES } from "@/lib/customMedia";
import type { Entry } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";

/** "Add missing movie": a sequel, prequel or other release left out. */
export function AddMovie({
  entries,
  groupName,
}: {
  entries: Entry[];
  groupName: string;
}) {
  const editing = useEntryEditing();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [errors, setErrors] = useState<{ title?: string; year?: string }>({});
  const [added, setAdded] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  if (!editing) return null;

  const start = () => {
    setTitle("");
    setYear("");
    setErrors({});
    setAdded("");
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    // The trigger comes back on the next render.
    requestAnimationFrame(() => trigger.current?.focus());
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = title.trim();
    const next: typeof errors = {};
    if (!name) next.title = "Enter the movie's title.";
    else if (
      entries.some((entry) => entry.title.toLowerCase() === name.toLowerCase())
    ) {
      next.title = "That one is already listed.";
    } else if (editing.all.length >= MAX_ENTRIES) {
      next.title = `A title can hold up to ${MAX_ENTRIES}.`;
    }
    if (year && !(/^\d{4}$/.test(year) && +year >= 1880 && +year <= 2100)) {
      next.year = "Use a year from 1880 to 2100.";
    }
    setErrors(next);
    if (next.title || next.year) return;

    editing.addMovie(name, year || undefined);
    setAdded(`Added ${name}.`);
    setTitle("");
    setYear("");
  };

  if (!open) {
    return (
      <div className="px-2 py-2">
        <Button
          ref={trigger}
          variant="secondary"
          className="w-full"
          aria-label={`Add missing movie: ${groupName}`}
          onClick={start}
        >
          Add missing movie
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && close()}
      aria-label={`Add missing movie: ${groupName}`}
      className="my-2 flex flex-col gap-3 rounded-md bg-hover p-3"
    >
      <p className="text-caption text-secondary">
        A sequel, prequel or spin-off that isn&apos;t listed.
      </p>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <Field
          label="Movie title"
          maxLength={160}
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={errors.title}
        />
        <Field
          label="Year (optional)"
          inputMode="numeric"
          value={year}
          onChange={(event) => setYear(event.target.value.trim())}
          error={errors.year}
        />
      </div>
      <div className="flex items-center gap-2">
        <p role="status" className="min-w-0 flex-1 text-caption text-secondary">
          {added}
        </p>
        <Button variant="secondary" onClick={close}>
          Done
        </Button>
        <Button type="submit">Add</Button>
      </div>
    </form>
  );
}
