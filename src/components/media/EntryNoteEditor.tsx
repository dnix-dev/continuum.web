import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

/** Replaces a row while its note is being written. */
export function EntryNoteEditor({
  note,
  title,
  onSave,
  onClose,
}: {
  note: string;
  title: string;
  /** An empty string removes the note. */
  onSave: (note: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(note);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(draft.trim());
    onClose();
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label={`Note on ${title}`}
      className="my-1 flex flex-col gap-3 rounded-md bg-hover p-4"
    >
      <Textarea
        label={`Note on ${title}`}
        maxLength={1000}
        autoFocus
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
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
