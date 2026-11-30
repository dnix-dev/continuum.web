"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TagField } from "@/components/ui/TagField";
import { useLibrary } from "@/context/LibraryProvider";
import type { MediaItem } from "@/types/media";

export function TagForm({
  item,
  onClose,
}: {
  item: MediaItem;
  onClose: () => void;
}) {
  const { setTag } = useLibrary();
  const [tag, setDraft] = useState<string | null>(item.tag ?? "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTag(item.id, tag?.trim() || undefined);
    onClose();
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label="Set tag"
      className="flex flex-col gap-4 rounded-lg bg-surface p-4 shadow-sm"
    >
      <TagField value={tag} onChange={setDraft} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
