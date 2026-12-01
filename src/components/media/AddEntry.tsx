"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { entryNoun, MAX_ENTRIES } from "@/lib/customMedia";
import { numberAfter, readEntryNumber } from "@/lib/entryNumber";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";

// The next whole number, even after a decimal one.
const nextNumber = (entries: Entry[]) =>
  Math.floor(Math.max(0, ...entries.map((entry) => entry.number ?? 0))) + 1;

/** "Add episode" for one season or list. Stays open to add several. */
export function AddEntry({
  type,
  season,
  entries,
  groupName,
}: {
  type: MediaType;
  season?: number;
  entries: Entry[];
  groupName: string;
}) {
  const editing = useEntryEditing();
  const [open, setOpen] = useState(false);
  const [number, setNumber] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [added, setAdded] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  if (!editing) return null;

  const noun = entryNoun(type);

  const start = () => {
    setNumber(String(nextNumber(entries)));
    setTitle("");
    setError("");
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
    const value = readEntryNumber(number);
    let problem = "";
    if (value === undefined) {
      problem = `Enter the ${noun} number, such as 12 or 12.1.`;
    } else if (entries.some((entry) => entry.number === value)) {
      problem = `${groupName} already has ${noun} ${value}.`;
    } else if (editing.all.length >= MAX_ENTRIES) {
      problem = `A title can hold up to ${MAX_ENTRIES}.`;
    }
    setError(problem);
    if (problem || value === undefined) return;

    editing.add(season, value, title.trim());
    setAdded(`Added ${noun} ${value}.`);
    setNumber(String(numberAfter(value)));
    setTitle("");
  };

  if (!open) {
    return (
      <div className="px-2 py-2">
        <Button
          ref={trigger}
          variant="secondary"
          className="w-full"
          aria-label={`Add ${noun}: ${groupName}`}
          onClick={start}
        >
          Add {noun}
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && close()}
      aria-label={`Add ${noun}: ${groupName}`}
      className="my-2 flex flex-col gap-3 rounded-md bg-hover p-3"
    >
      <div className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <Field
          label="Number"
          inputMode="decimal"
          autoFocus
          value={number}
          onChange={(event) => setNumber(event.target.value.trim())}
          error={error}
        />
        <Field
          label="Title (optional)"
          maxLength={160}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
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
