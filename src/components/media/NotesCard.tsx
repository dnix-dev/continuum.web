"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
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
    // The Edit button comes back on the next render.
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
        className="flex flex-col gap-2 rounded-lg bg-surface p-4 shadow-sm"
      >
        <h2 className="text-caption font-medium">Notes</h2>
        <LinkedText value={notes} />
        <div className="flex items-center justify-end gap-2">
          <p role="status" className="mr-auto text-caption text-secondary">
            {saved ? "Saved" : ""}
          </p>
          <Button
            ref={editButton}
            variant="secondary"
            onClick={() => {
              setDraft(notes);
              setSaved(false);
              setEditing(true);
            }}
          >
            Edit note
          </Button>
        </div>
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
