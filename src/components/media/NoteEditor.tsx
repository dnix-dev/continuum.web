"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { NoteTile } from "./NoteTile";

/** The most a note can hold: the limit the text field enforces. */
export const NOTE_MAX = 1000;
/** The tallest the editor grows before it scrolls. */
const MAX_GROW = 320;

/**
 * The box a note is written in: the title's notes and a film's note both use
 * it. The caller decides what is saved and what closing means.
 */
export function NoteEditor({
  notes,
  autoFocus,
  label,
  className,
  tip,
  onSave,
  onCancel,
}: {
  /** The note as it is saved, so Save waits for a change. */
  notes: string;
  autoFocus: boolean;
  /** Names the box for screen readers. */
  label: string;
  className?: string;
  /** A hint under the box, read out with it. */
  tip?: ReactNode;
  /** The text, trimmed; it may be empty. */
  onSave: (text: string) => void;
  onCancel: () => void;
}) {
  const headingId = useId();
  const fieldId = useId();
  const counterId = useId();
  const tipId = useId();
  const [draft, setDraft] = useState(notes);
  const field = useRef<HTMLTextAreaElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const changed = draft.trim() !== notes;
  const near = draft.length > NOTE_MAX * 0.9;

  // The field grows with its text up to a limit, then scrolls.
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_GROW)}px`;
  }, [draft]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!changed) return;
    onSave(draft.trim());
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      onCancel();
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      form.current?.requestSubmit();
    }
  };

  return (
    <form
      ref={form}
      onSubmit={submit}
      aria-label={label}
      aria-labelledby={headingId}
      className={cn(
        "flex flex-col rounded-[20px] border border-border bg-surface p-3.5 shadow-sm min-[720px]:p-4",
        className,
      )}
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
        autoFocus={autoFocus}
        maxLength={NOTE_MAX}
        rows={3}
        placeholder="Write a note..."
        aria-describedby={tip ? `${tipId} ${counterId}` : counterId}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        // The caret goes to the end of the text, not the start.
        onFocus={(event) => {
          const { value } = event.currentTarget;
          event.currentTarget.setSelectionRange(value.length, value.length);
        }}
        className="block min-h-24 w-full resize-none rounded-[12px] bg-surface px-3.5 py-2.5 text-[16px] leading-6 text-primary outline-none placeholder:text-muted shadow-[inset_0_0_0_1px_var(--border)] focus:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] min-[720px]:text-[14.5px] min-[720px]:leading-[1.55]"
      />
      {tip && (
        <div id={tipId} className="mt-2 text-[12.5px] text-muted">
          {tip}
        </div>
      )}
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
          {draft.length} / {NOTE_MAX}
          <span className="hidden min-[720px]:inline">
            {" "}
            · Ctrl/⌘ + Enter to save · Esc to cancel
          </span>
        </p>
        <Button
          variant="soft"
          onClick={onCancel}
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
