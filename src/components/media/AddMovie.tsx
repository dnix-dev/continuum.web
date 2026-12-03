"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { MAX_ENTRIES } from "@/lib/customMedia";
import type { Entry, FilmDetails } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { MovieSearch } from "./MovieSearch";
import { useAboveKeyboard } from "./useAboveKeyboard";

const KINDS = [
  { value: "movie", label: "Movie" },
  { value: "short", label: "Short film" },
  { value: "special", label: "Special" },
] as const;

/** A release left out of the list: searched for, or typed in. */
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
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("movie");
  const [errors, setErrors] = useState<{ title?: string; year?: string }>({});
  const [added, setAdded] = useState("");
  // Typing it in is the exception, so those fields wait to be asked for.
  const [byHand, setByHand] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useAboveKeyboard(panel, open);
  if (!editing) return null;

  const start = () => {
    setTitle("");
    setYear("");
    setKind("movie");
    setErrors({});
    setAdded("");
    setByHand(false);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    // The trigger comes back on the next render.
    requestAnimationFrame(() => trigger.current?.focus());
  };

  const isListed = (name: string) =>
    entries.some((entry) => entry.title.toLowerCase() === name.toLowerCase());
  const full = editing.all.length >= MAX_ENTRIES;
  const fullMessage = `A title can hold up to ${MAX_ENTRIES}.`;

  const add = (name: string, releaseYear?: string, film?: FilmDetails) => {
    editing.addMovie(name, releaseYear, film);
    setAdded(`Added ${name}.`);
  };

  // A search result's title and year come ready to use.
  const addFound = (name: string, releaseYear?: string, film?: FilmDetails) => {
    if (full) return setAdded(fullMessage);
    add(name, releaseYear, film);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = title.trim();
    const next: typeof errors = {};
    if (!name) next.title = "Enter the movie's title.";
    else if (isListed(name)) next.title = "That one is already listed.";
    else if (full) next.title = fullMessage;
    if (year && !(/^\d{4}$/.test(year) && +year >= 1880 && +year <= 2100)) {
      next.year = "Use a year from 1880 to 2100.";
    }
    setErrors(next);
    if (next.title || next.year) return;

    add(name, year || undefined, {
      isShort: kind === "short",
      isSpecial: kind === "special",
    });
    setTitle("");
    setYear("");
    setKind("movie");
  };

  if (!open) {
    return (
      <div className="px-2 py-2">
        <Button
          ref={trigger}
          variant="secondary"
          className="w-full"
          aria-label={`Add missing or unlisted: ${groupName}`}
          onClick={start}
        >
          Add missing or unlisted
        </Button>
      </div>
    );
  }

  return (
    <div
      ref={panel}
      data-above-keyboard
      role="group"
      onKeyDown={(event) => event.key === "Escape" && close()}
      aria-label={`Add missing or unlisted: ${groupName}`}
      className="my-2 flex flex-col gap-4 rounded-md bg-hover p-4"
    >
      <p className="text-caption text-secondary">
        A sequel, prequel, short or spin-off that isn&apos;t listed.
      </p>
      <MovieSearch isListed={isListed} onAdd={addFound} />
      {byHand ? (
        <form
          data-above-keyboard
          noValidate
          onSubmit={submit}
          aria-labelledby="add-by-hand"
          className="flex flex-col gap-3 border-t border-border pt-4"
        >
          <h3 id="add-by-hand" className="font-semibold">
            Or type it in
          </h3>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
            <Field
              label="Movie title"
              autoFocus
              maxLength={160}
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
          {/* One row from 640px: the choice, then Add at the far end. */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SegmentedControl
              name={`kind-${groupName}`}
              options={KINDS}
              value={kind}
              onChange={setKind}
              className="sm:w-72"
            />
            <Button type="submit" className="sm:min-w-28">
              Add
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => setByHand(true)}
        >
          Type it in instead
        </Button>
      )}
      <div className="flex items-center gap-3 border-t border-border pt-4">
        <p role="status" className="min-w-0 flex-1 text-caption text-secondary">
          {added}
        </p>
        <Button variant="secondary" onClick={close}>
          Done
        </Button>
      </div>
    </div>
  );
}
