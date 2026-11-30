"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeLabel } from "@/lib/mediaTypes";

/** Adds a title you already have, or goes to search for a new one. */
export function AddToGroup({ groupId }: { groupId: string }) {
  const { library, addToGroup } = useLibrary();
  const { showView } = useView();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const available = library.filter((item) => !item.groupId);
  const selected = available.find((item) => item.id === choice) ?? available[0];

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  };

  if (!open) {
    return (
      <Button ref={trigger} variant="secondary" onClick={() => setOpen(true)}>
        Add to group
      </Button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Add to group"
      onKeyDown={(event) => event.key === "Escape" && close()}
      className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-sm"
    >
      {selected && (
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Select
              label="From your library"
              autoFocus
              value={selected.id}
              onChange={(event) => setChoice(event.target.value)}
              options={available.map((item) => ({
                value: item.id,
                label: `${item.title} (${typeLabel(item.type)})`,
              }))}
            />
          </div>
          <Button
            onClick={() => {
              addToGroup(groupId, [selected.id]);
              close();
            }}
          >
            Add
          </Button>
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button
          variant="secondary"
          onClick={() => showView({ name: "search", groupId })}
        >
          Search or add your own
        </Button>
      </div>
    </div>
  );
}
