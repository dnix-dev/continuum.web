"use client";

import { useState, type FormEvent } from "react";
import { validateDetails } from "@/components/search/validateCustom";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useLibrary } from "@/context/LibraryProvider";
import type { MediaItem } from "@/types/media";

/** Renames a title. The year of a searched title belongs to its source. */
export function EditDetailsForm({
  item,
  onClose,
}: {
  item: MediaItem;
  onClose: () => void;
}) {
  const { library, updateDetails, renameTitle } = useLibrary();
  const [title, setTitle] = useState(item.title);
  const [year, setYear] = useState(item.year ? String(item.year) : "");
  const [errors, setErrors] = useState<ReturnType<typeof validateDetails>>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = title.trim();
    const next = validateDetails(name, item.custom ? year : "");
    const duplicate = library.some(
      (other) =>
        other.id !== item.id &&
        other.type === item.type &&
        other.title.toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) next.title = "That's already in your library.";
    setErrors(next);
    if (Object.keys(next).length) return;
    if (item.custom) {
      updateDetails(item.id, name, year ? Number(year) : undefined);
    } else {
      renameTitle(item.id, name);
    }
    onClose();
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label="Rename"
      className="flex flex-col gap-4 rounded-lg bg-surface p-4 shadow-sm"
    >
      <Field
        label="Title"
        maxLength={120}
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={errors.title}
      />
      {item.custom && (
        <Field
          label="Year (optional)"
          inputMode="numeric"
          value={year}
          onChange={(event) => setYear(event.target.value.trim())}
          error={errors.year}
        />
      )}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
