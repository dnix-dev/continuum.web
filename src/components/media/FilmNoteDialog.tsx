"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  FileTextIcon,
  FilmIcon,
  LinkIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { cn } from "@/lib/cn";
import type { Entry, MediaItem } from "@/types/media";
import { LinkCard } from "./LinkCard";
import { NoteEditor } from "./NoteEditor";
import { useLinkForm } from "./useLinkForm";

type Tab = "notes" | "link";

/** The link tab: what is saved, or the form for it, in place. */
function LinkTab({
  item,
  entry,
  adding,
  setAdding,
  form,
}: {
  item: MediaItem;
  entry: Entry;
  adding: boolean;
  setAdding: (adding: boolean) => void;
  form: ReturnType<typeof useLinkForm>;
}) {
  if (adding) {
    return (
      <form id="source-form" onSubmit={form.submit} noValidate>
        {form.fields}
      </form>
    );
  }
  if (entry.link?.url) {
    return (
      <LinkCard
        item={item}
        entry={entry}
        kind="watch"
        narrow
        onEdit={() => setAdding(true)}
      />
    );
  }
  return (
    <LinkCard
      item={item}
      entry={entry}
      kind="watch"
      narrow
      onEdit={() => setAdding(true)}
      empty={
        <div className="flex w-full items-center gap-3.5 rounded-[18px] border-[1.5px] border-dashed border-(--bord) bg-surface p-4 max-sm:flex-col max-sm:items-stretch">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold">Add a link</p>
            <p className="text-[13px] leading-snug text-secondary">
              Save the page you watch this on, so it&apos;s one tap away.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-accent px-4 text-[14px] font-semibold text-on-accent shadow-[0_6px_16px_-4px_var(--glow)] outline-none hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:h-12 max-sm:w-full max-sm:text-[15px] [&_svg]:size-4"
          >
            <PlusIcon />
            Add link
          </button>
        </div>
      }
    />
  );
}

/**
 * A film's note and its own link, in two tabs: the note is written right
 * here, and the link is added here too, with no second window.
 */
export function FilmNoteDialog({
  title,
  meta,
  item,
  entry,
  tab,
  onSaveNote,
  returnFocus,
  onClose,
}: {
  title: string;
  /** "Movie · 2026", under the title. */
  meta: string;
  /** The collection the film is in. */
  item: MediaItem;
  entry: Entry;
  /** The tab it opens on. */
  tab: Tab;
  /** An empty string removes the note. */
  onSaveNote: (note: string) => void;
  /** Where focus goes on closing, when it isn't where the window was opened from. */
  returnFocus?: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const [shown, setShown] = useState<Tab>(tab);
  const [adding, setAdding] = useState(false);
  const form = useLinkForm({
    item,
    entry,
    kind: "watch",
    onDone: () => setAdding(false),
  });
  const note = entry.note?.trim() ? entry.note : undefined;
  const noteField = useRef<HTMLTextAreaElement>(null);

  // The first empty box takes focus as the form opens.
  useEffect(() => {
    if (!adding) return;
    // After the window has settled the focus it lost with the button it replaces.
    const timer = setTimeout(() => form.first.current?.focus(), 80);
    return () => clearTimeout(timer);
    // Once, as the form opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adding]);

  const footer =
    shown !== "link" ? undefined : adding ? (
      <div className="flex w-full flex-wrap items-center gap-2.5 sm:flex-nowrap">
        {entry.link && (
          <button
            type="button"
            onClick={form.remove}
            className="order-last inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 text-[14px] font-semibold text-danger outline-none hover:bg-[color-mix(in_srgb,var(--danger)_16%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:order-first sm:mr-auto sm:h-10 sm:w-auto [&_svg]:size-4"
          >
            <TrashIcon />
            Remove
          </button>
        )}
        <Button
          variant="soft"
          className={cn(MODAL_BUTTON, "h-12 flex-1 sm:h-10 sm:flex-none")}
          onClick={() => setAdding(false)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          form="source-form"
          disabled={form.invalid || !form.changed}
          className={cn(
            MODAL_BUTTON,
            "h-12 flex-1 whitespace-nowrap shadow-[0_6px_16px_-4px_var(--glow)] sm:h-10 sm:flex-none [&_svg]:size-4",
          )}
        >
          <CheckIcon />
          Save link
        </Button>
      </div>
    ) : (
      <Button
        variant="soft"
        className={cn(MODAL_BUTTON, "h-12 w-full sm:h-10 sm:w-auto")}
        onClick={onClose}
      >
        Close
      </Button>
    );

  return (
    <Modal
      size="fields"
      title={title}
      description={meta}
      icon={
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-5"
        >
          <FilmIcon />
        </span>
      }
      onClose={onClose}
      initialFocus={tab === "notes" ? noteField : undefined}
      finalFocus={returnFocus}
      footer={footer}
    >
      <div className="flex flex-col gap-4">
        <SegmentedTabs
          aria-label={`Note and link for ${title}`}
          keepWords
          items={[
            {
              value: "notes",
              label: "Notes",
              icon: <FileTextIcon />,
              dot: Boolean(note),
              ariaLabel: note ? "Notes, note saved" : "Notes",
            },
            {
              value: "link",
              label: "Link",
              icon: <LinkIcon />,
              dot: Boolean(entry.link?.url),
              ariaLabel: entry.link?.url ? "Link, link saved" : "Link",
            },
          ]}
          value={shown}
          onValueChange={(next) => {
            setShown(next);
            setAdding(false);
          }}
        />
        {shown === "notes" ? (
          <NoteEditor
            plain
            notes={entry.note ?? ""}
            autoFocus
            fieldRef={noteField}
            label={`Note on ${title}`}
            onSave={(text) => {
              onSaveNote(text);
              onClose();
            }}
            onCancel={onClose}
          />
        ) : (
          <LinkTab
            item={item}
            entry={entry}
            adding={adding}
            setAdding={setAdding}
            form={form}
          />
        )}
      </div>
    </Modal>
  );
}
