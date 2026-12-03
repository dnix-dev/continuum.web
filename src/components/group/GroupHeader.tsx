"use client";

import { useRef, useState, type FormEvent } from "react";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Field } from "@/components/ui/Field";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { CoverStack } from "@/components/library/cover-stack";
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
  // Save waits for a real change to a name that isn't empty.
  const changed = draft.trim() !== "" && draft.trim() !== name;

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
      <header className="flex items-center gap-[18px]">
        <CoverStack
          items={members}
          className="h-[60px] w-11 rounded-[12px] sm:h-[76px] sm:w-14 [&:not(:first-child)]:-ml-[18px] sm:[&:not(:first-child)]:-ml-[22px]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold tracking-[0.05em] text-muted uppercase">
            Group
          </p>
          <h1
            title={name}
            className="truncate text-2xl font-bold tracking-tight min-[720px]:text-[30px] min-[720px]:leading-tight"
          >
            {name}
          </h1>
          <p className="truncate text-[13px] text-secondary min-[720px]:text-[14.5px]">
            {members.length} {members.length === 1 ? "title" : "titles"} ·{" "}
            {[...new Set(members.map((item) => typeLabel(item.type)))].join(
              ", ",
            )}{" "}
            ·{" "}
            {members.filter((item) => statusOf(item.entries) === "done").length}{" "}
            of {members.length} done
          </p>
        </div>
        <ActionMenu
          label={`Options for ${name} group`}
          className="size-10 rounded-[12px] bg-hover hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[18px]"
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
          className="flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-3.5 shadow-sm min-[720px]:p-4"
        >
          <Field
            label="Group name"
            maxLength={120}
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="flex items-center justify-end gap-2">
            <p role="status" className="mr-auto text-caption text-secondary">
              {changed ? "Not saved yet" : ""}
            </p>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={!changed}>
              Save
            </Button>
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
