"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { CheckIcon, FileTextIcon, PencilIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { LinkedText } from "./LinkedText";

/** The most a note can hold: the limit the text field enforces. */
const MAX = 1000;
/** The tallest the editor grows before it scrolls. */
const MAX_GROW = 320;

/** The note's icon tile, the same in every state. */
function NoteTile() {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-hover [&_svg]:size-4"
    >
      <FileTextIcon />
    </span>
  );
}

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

/**
 * The note on a title: shown with clickable links, or edited as plain text.
 * Nothing is kept until it is saved.
 */
export function NotesCard({
  notes,
  autoFocus,
  onSave,
  onClose,
}: {
  notes: string;
  autoFocus: boolean;
  /** An empty string removes the note. */
  onSave: (notes: string) => void;
  onClose: () => void;
}) {
  const headingId = useId();
  const fieldId = useId();
  const counterId = useId();
  const [editing, setEditing] = useState(!notes);
  const [draft, setDraft] = useState(notes);
  const [saved, setSaved] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const changed = draft.trim() !== notes;
  const near = draft.length > MAX * 0.9;

  // The field grows with its text up to a limit, then scrolls.
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_GROW)}px`;
  }, [draft, editing]);

  const stopEditing = () => {
    setEditing(false);
    // The pencil comes back on the next render.
    requestAnimationFrame(() => editButton.current?.focus());
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!changed) return;
    const next = draft.trim();
    onSave(next);
    if (!next) return onClose();
    setDraft(next);
    setSaved(true);
    stopEditing();
  };

  // Drops unsaved text; an unsaved new note closes altogether.
  const cancel = () => {
    setDraft(notes);
    if (!notes) return onClose();
    stopEditing();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      cancel();
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      form.current?.requestSubmit();
    }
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
                setDraft(notes);
                setSaved(false);
                setEditing(true);
              }}
            >
              <PencilIcon />
            </IconButton>
          </div>
          <div className="mt-1 text-[14.5px] leading-[1.55]">
            <NoteText value={notes} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <form
      ref={form}
      onSubmit={submit}
      aria-labelledby={headingId}
      className="flex flex-col rounded-[20px] border border-border bg-surface p-3.5 shadow-sm min-[720px]:p-4"
    >
      <div className="mb-2.5 flex items-center gap-2.5">
        <NoteTile />
        <h2 id={headingId} className="text-[14px] font-bold">
          {notes ? "Edit notes" : "Add a note"}
        </h2>
      </div>
      <label htmlFor={fieldId} className="sr-only">
        Notes
      </label>
      <textarea
        ref={field}
        id={fieldId}
        value={draft}
        autoFocus={autoFocus || Boolean(notes)}
        maxLength={MAX}
        rows={3}
        placeholder="Write a note..."
        aria-describedby={counterId}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        // The caret goes to the end of the text, not the start.
        onFocus={(event) => {
          const { value } = event.currentTarget;
          event.currentTarget.setSelectionRange(value.length, value.length);
        }}
        className="block min-h-24 w-full resize-none rounded-[12px] bg-surface px-3.5 py-2.5 text-[16px] leading-6 text-primary outline-none placeholder:text-muted shadow-[inset_0_0_0_1px_var(--border)] focus:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] min-[720px]:text-[14.5px] min-[720px]:leading-[1.55]"
      />
      <div className="mt-2.5 flex flex-col gap-2 min-[720px]:flex-row min-[720px]:items-center">
        {/* On a phone the counter sits under the buttons, Save on top. */}
        <p
          id={counterId}
          aria-live={near ? "polite" : undefined}
          className={cn(
            "order-3 text-center text-[12.5px] text-muted min-[720px]:order-none min-[720px]:mr-auto min-[720px]:text-left",
            near && "text-danger",
          )}
        >
          {draft.length} / {MAX}
          <span className="hidden min-[720px]:inline">
            {" "}
            · Ctrl/⌘ + Enter to save · Esc to cancel
          </span>
        </p>
        <Button
          variant="soft"
          onClick={cancel}
          className="order-2 min-h-11 w-full rounded-[12px] text-[14px] font-semibold min-[720px]:order-none min-[720px]:min-h-10 min-[720px]:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!changed}
          className="order-1 min-h-11 w-full rounded-[12px] text-[14px] font-semibold min-[720px]:order-none min-[720px]:min-h-10 min-[720px]:w-auto [&_svg]:size-4"
        >
          <CheckIcon />
          Save note
        </Button>
      </div>
    </form>
  );
}
