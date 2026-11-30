"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useLibrary } from "@/context/LibraryProvider";
import { libraryRows, normalizeName } from "@/lib/group";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";

/** Puts a title in a group, or starts one with another title. */
export function GroupPicker({
  item,
  onClose,
  onCancel,
}: {
  item: MediaItem;
  onClose: () => void;
  onCancel: () => void;
}) {
  const { library, groups, addToGroup, createGroup } = useLibrary();
  const name = normalizeName(item.title);

  // The first option is the default: a same-named group if there is one,
  // otherwise a new group with only this title.
  const options = libraryRows(library, groups)
    .filter((row) => row.kind === "group" || row.item.id !== item.id)
    .map((row) =>
      row.kind === "group"
        ? {
            value: row.id,
            label: `${row.name} group`,
            rank: normalizeName(row.name) === name ? 0 : 2,
            apply: () => addToGroup(row.id, [item.id]),
          }
        : {
            value: row.item.id,
            label: `New group with ${row.item.title} (${typeLabel(row.item.type)})`,
            rank: normalizeName(row.item.title) === name ? 1 : 3,
            apply: () => createGroup(item.title, [item.id, row.item.id]),
          },
    );
  options.push({
    value: "alone",
    label: "New group with just this title",
    rank: 0.5,
    apply: () => createGroup(item.title, [item.id]),
  });
  options.sort((a, b) => a.rank - b.rank);

  const [choice, setChoice] = useState(options[0].value);

  return (
    <div
      role="group"
      aria-label="Add to group"
      onKeyDown={(event) => event.key === "Escape" && onCancel()}
      className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-sm"
    >
      <Select
        label="Add to"
        autoFocus
        value={choice}
        onChange={(event) => setChoice(event.target.value)}
        options={options.map(({ value, label }) => ({ value, label }))}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          onClick={() => {
            options.find((option) => option.value === choice)?.apply();
            onClose();
          }}
        >
          Add
        </Button>
      </div>
    </div>
  );
}
