"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TagField } from "@/components/ui/TagField";

/** Replaces a film's row while its tag is being set. */
export function EntryTagEditor({
  tag,
  title,
  onSave,
  onClose,
}: {
  tag: string;
  title: string;
  /** An empty string removes the tag. */
  onSave: (tag: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(tag);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(draft?.trim() ?? "");
    onClose();
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label={`Tag on ${title}`}
      className="my-1 flex flex-col gap-3 rounded-md bg-hover p-4"
    >
      <TagField value={draft} onChange={setDraft} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
