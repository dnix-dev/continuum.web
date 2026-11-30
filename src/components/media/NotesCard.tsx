"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PencilIcon } from "@/components/ui/icons";
import { Textarea } from "@/components/ui/Textarea";
import { LinkedText } from "./LinkedText";

/**
 * The note on a title: shown with clickable links, or edited as plain text.
 * Nothing is kept until it is saved.
 */
export function NotesCard({
  notes,
  autoFocus,
  onSave,
  onClose,
}: {
  notes: string;
  autoFocus: boolean;
  /** An empty string removes the note. */
  onSave: (notes: string) => void;
  onClose: () => void;
}) {
  const [editing, setEditing] = useState(!notes);
  const [draft, setDraft] = useState(notes);
  const [saved, setSaved] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const changed = draft.trim() !== notes;

  const stopEditing = () => {
    setEditing(false);
    // The pencil comes back on the next render.
    requestAnimationFrame(() => editButton.current?.focus());
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = draft.trim();
    onSave(next);
    if (!next) return onClose();
    setDraft(next);
    setSaved(true);
    stopEditing();
  };

  // Drops unsaved text; an unsaved new note closes altogether.
  const cancel = () => {
    setDraft(notes);
    if (!notes) return onClose();
    stopEditing();
  };

  if (!editing && notes) {
    return (
      <section
        aria-label="Note"
        className="rounded-lg bg-surface px-4 pb-3 shadow-sm"
      >
        <div className="flex min-h-11 items-center gap-2">
          <h2 className="text-caption font-medium">Notes</h2>
          <p role="status" className="ml-auto text-caption text-secondary">
            {saved ? "Saved" : ""}
          </p>
          <IconButton
            ref={editButton}
            label="Edit note"
            // Into the card's padding, so the row stays short.
            className="-mr-3"
            onClick={() => {
              setDraft(notes);
              setSaved(false);
              setEditing(true);
            }}
          >
            <PencilIcon />
          </IconButton>
        </div>
        <LinkedText value={notes} />
      </section>
    );
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Note"
      className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-sm"
    >
      <Textarea
        label="Notes"
        placeholder="Anything you want to remember about it, including links"
        autoFocus={autoFocus || Boolean(notes)}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className="flex items-center justify-end gap-2">
        <p role="status" className="mr-auto text-caption text-secondary">
          {changed ? "Not saved yet" : ""}
        </p>
        <Button variant="secondary" onClick={cancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!changed}>
          Save note
        </Button>
      </div>
    </form>
  );
}
