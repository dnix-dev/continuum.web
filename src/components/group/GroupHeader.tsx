"use client";

import { useRef, useState, type FormEvent } from "react";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Field } from "@/components/ui/Field";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { groupLastInfo } from "@/lib/group";
import type { MediaItem } from "@/types/media";

type Panel = "rename" | "delete";

/** The group heading, with rename, ungroup and delete in its ⋮ menu. */
export function GroupHeader({
  id,
  name,
  members,
}: {
  id: string;
  name: string;
  members: MediaItem[];
}) {
  const { library, renameGroup, dissolveGroup, removeItems } = useLibrary();
  const { showView } = useView();
  const [open, setOpen] = useState<Panel | null>(null);
  const [draft, setDraft] = useState(name);
  const menuButton = useRef<HTMLButtonElement>(null);
  const opening = useRef(false);
  const last = groupLastInfo(members, name);

  const show = (panel: Panel) => {
    opening.current = true;
    setDraft(name);
    setOpen(panel);
  };
  const close = () => {
    menuButton.current?.focus();
    setOpen(null);
  };

  const rename = (event: FormEvent) => {
    event.preventDefault();
    if (draft.trim()) renameGroup(id, draft.trim());
    close();
  };

  const ungroup = () => {
    dissolveGroup(id);
    showView({ name: "media", id: members[0].id });
  };

  const deleteAll = () => {
    const next = library.find((item) => item.groupId !== id);
    removeItems(members.map((item) => item.id));
    showView(next ? { name: "media", id: next.id } : { name: "home" });
  };

  return (
    <div className="flex flex-col gap-3">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-large-title font-semibold text-balance">
            {name}
          </h1>
          <p className="text-secondary">
            Group · {members.length} {members.length === 1 ? "title" : "titles"}
          </p>
          {last && <p className="mt-3 text-caption text-secondary">{last}</p>}
        </div>
        <ActionMenu
          label={`Options for ${name} group`}
          triggerRef={menuButton}
          keepFocus={() => {
            const keep = opening.current;
            opening.current = false;
            return keep;
          }}
          actions={[
            { label: "Rename group", onSelect: () => show("rename") },
            { label: "Ungroup (keep titles)", onSelect: ungroup },
            {
              label: "Delete group and titles",
              danger: true,
              onSelect: () => show("delete"),
            },
          ]}
        />
      </header>
      {open === "rename" && (
        <form
          onSubmit={rename}
          onKeyDown={(event) => event.key === "Escape" && close()}
          aria-label="Rename group"
          className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-sm"
        >
          <Field
            label="Group name"
            maxLength={120}
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      )}
      {open === "delete" && (
        <ConfirmDialog
          title="Delete group?"
          message={`“${name}” and all ${members.length} of its titles will be removed. Their progress and notes will be lost.`}
          confirmLabel="Delete all"
          onConfirm={deleteAll}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
    </div>
  );
}
