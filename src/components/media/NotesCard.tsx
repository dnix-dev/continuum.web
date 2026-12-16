"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { PencilIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { LinkedText } from "./LinkedText";
import { NoteEditor } from "./NoteEditor";
import { NoteTile } from "./NoteTile";

/** A note's text, clamped to three lines with Show more when it runs over. */
function NoteText({ value }: { value: string }) {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Measured while clamped; left alone while expanded, when it can't be told.
  useLayoutEffect(() => {
    const text = box.current?.firstElementChild;
    if (expanded || !(text instanceof HTMLElement)) return;
    const measure = () =>
      setOverflowing(text.scrollHeight > text.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    return () => observer.disconnect();
  }, [value, expanded]);

  return (
    <div ref={box}>
      <LinkedText
        value={value}
        className={cn(!expanded && "line-clamp-3")}
      />
      {(overflowing || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-1 block rounded-[8px] text-[13px] font-semibold text-accent-hover outline-none hover:underline focus-visible:shadow-[0_0_0_3px_var(--ring)]"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

/** The words a note can hold that follow your progress. */
function PlaceholderTip({ unit }: { unit: string }) {
  return (
    <>
      <p>Tip: these fill in as you go, in links too.</p>
      <ul className="mt-1 flex flex-col gap-0.5">
        {["number", "name"].map((part) => (
          <li key={part}>
            <code className="font-semibold text-secondary select-all">
              {`{{${unit}_${part}}}`}
            </code>{" "}
            next {unit} {part}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * The note on a title: shown with clickable links, or edited as plain text.
 * Nothing is kept until it is saved.
 */
export function NotesCard({
  notes,
  shownNotes,
  unit,
  autoFocus,
  onSave,
  onClose,
}: {
  notes: string;
  /** The note with its placeholders filled in, for reading. */
  shownNotes: string;
  /** "chapter" or "episode", for the placeholder tip; none for films. */
  unit?: string;
  autoFocus: boolean;
  /** An empty string removes the note. */
  onSave: (notes: string) => void;
  onClose: () => void;
}) {
  const headingId = useId();
  const [editing, setEditing] = useState(!notes);
  const [saved, setSaved] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);

  const stopEditing = () => {
    setEditing(false);
    // The pencil comes back on the next render.
    requestAnimationFrame(() => editButton.current?.focus());
  };

  const save = (next: string) => {
    onSave(next);
    if (!next) return onClose();
    setSaved(true);
    stopEditing();
  };

  // Drops unsaved text; an unsaved new note closes altogether.
  const cancel = () => {
    if (!notes) return onClose();
    stopEditing();
  };

  if (!editing && notes) {
    return (
      <section
        aria-labelledby={headingId}
        className="flex gap-3 rounded-[20px] border border-border bg-surface px-3.5 py-3 shadow-sm min-[720px]:px-4 min-[720px]:py-3.5"
      >
        <NoteTile />
        <div className="min-w-0 flex-1">
          <div className="flex min-h-8 items-center gap-2">
            <h2 id={headingId} className="text-[14px] font-bold">
              Notes
            </h2>
            <p role="status" className="text-caption text-secondary">
              {saved ? "Saved" : ""}
            </p>
            <IconButton
              ref={editButton}
              label="Edit notes"
              // A 44px tap area on a phone around the 32px visible button.
              className="-my-1.5 -mr-1.5 ml-auto size-11 rounded-[10px] [&_svg]:size-4 min-[720px]:m-0 min-[720px]:ml-auto min-[720px]:size-8"
              onClick={() => {
                setSaved(false);
                setEditing(true);
              }}
            >
              <PencilIcon />
            </IconButton>
          </div>
          <div className="mt-1 text-[14.5px] leading-[1.55]">
            <NoteText value={shownNotes} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <NoteEditor
      notes={notes}
      autoFocus={autoFocus || Boolean(notes)}
      label="Note"
      tip={unit && <PlaceholderTip unit={unit} />}
      onSave={save}
      onCancel={cancel}
    />
  );
}
