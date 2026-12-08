"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "@/components/ui/Button";
import { AlertIcon, CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { defaultEntryTitle, entryNoun } from "@/lib/customMedia";
import { isMovieType } from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";

const BUTTON =
  "min-h-0 h-[46px] w-full rounded-[12px] px-[18px] text-[14px] font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-10 min-[720px]:w-auto";
/** The white Cancel of an editor. */
export const EDIT_BUTTON = `${BUTTON} bg-surface! ring-1 ring-border ring-inset`;
/** Its Save, grey until there is something to save. */
export const SAVE_BUTTON = `${BUTTON} disabled:bg-selected! disabled:text-muted! disabled:opacity-100`;

export const KBD =
  "rounded-[6px] bg-surface px-1.5 py-px font-sans text-[11.5px] font-semibold text-secondary ring-1 ring-border ring-inset";

/** The box a new name is typed in, with a button that empties it. */
export function TitleField({
  ref,
  value,
  onChange,
  invalid,
  ...props
}: Omit<ComponentProps<"input">, "onChange" | "value"> & {
  ref: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
}) {
  return (
    <div
      className={cn(
        "flex h-[46px] items-center gap-2.5 rounded-[13px] bg-surface pr-2.5 pl-3.5 ring-inset",
        invalid
          ? "shadow-(--shadow-field-invalid) ring-[1.5px] ring-danger"
          : "ring-1 ring-border focus-within:shadow-(--shadow-field-focus) focus-within:ring-[1.5px] focus-within:ring-accent",
      )}
    >
      <input
        {...props}
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={160}
        autoFocus
        aria-invalid={invalid || undefined}
        className="min-w-0 flex-1 bg-transparent text-[16px] font-medium outline-none placeholder:text-muted"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear title"
          onClick={() => {
            onChange("");
            ref.current?.focus();
          }}
          className="flex size-[26px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-hover text-muted outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[13px]"
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}

/**
 * Renaming an entry, as one card: its row (when it has one to show) with the
 * form under it on the soft accent tint.
 */
export function EntryEditor({
  type,
  entry,
  row,
  onSave,
  onClose,
}: {
  type: MediaType;
  entry: Entry;
  /** The row being renamed, kept in view above the form. */
  row?: ReactNode;
  onSave: (title: string) => void;
  onClose: () => void;
}) {
  const movie = isMovieType(type);
  // A movie must keep a name; clearing an episode goes back to its number.
  const fallback = movie
    ? entry.title
    : defaultEntryTitle(type, entry.number ?? 1);
  const name = movie ? "movie" : `${entryNoun(type)} ${entry.number}`;
  const [title, setTitle] = useState(
    !movie && entry.title === fallback ? "" : entry.title,
  );
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const card = useRef<HTMLFormElement>(null);

  useEffect(() => {
    field.current?.select();
    card.current?.scrollIntoView({ block: "nearest" });
  }, []);

  const empty = movie && !title.trim();
  const next = title.trim() || fallback;
  const unchanged = empty || next === entry.title;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (unchanged) return;
    onSave(next);
    onClose();
  };

  return (
    <form
      ref={card}
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label={`Rename ${entry.title}`}
      className="my-1 w-full overflow-hidden rounded-[20px] border-[1.5px] border-(--accent-line) bg-surface shadow-(--shadow-entry-hover)"
    >
      {row && <div className="border-b border-(--accent-line)">{row}</div>}
      <div className="bg-(--cover-wash) px-3 pt-3 pb-3.5 min-[720px]:px-4 min-[720px]:pt-3.5 min-[720px]:pb-4">
        <div className="mb-2 flex flex-wrap items-baseline gap-x-2">
          <label
            htmlFor={id}
            className="text-[13px] font-bold text-accent-hover"
          >
            Rename {name}
          </label>
          <span id={`${id}-help`} className="text-[12.5px] text-muted">
            Changes the name in your library only
          </span>
        </div>
        <TitleField
          ref={field}
          id={id}
          value={title}
          onChange={setTitle}
          invalid={empty}
          placeholder={movie ? "Enter a title" : fallback}
          aria-describedby={empty ? `${id}-error` : `${id}-help`}
        />
        <div className="mt-2.5 flex flex-col-reverse gap-2 min-[720px]:flex-row min-[720px]:items-center min-[720px]:gap-2.5">
          <div aria-live="polite" className="min-w-0 flex-1">
            {empty ? (
              <p
                id={`${id}-error`}
                className="flex items-center gap-1.5 text-[12.5px] font-medium text-danger [&_svg]:size-3.5"
              >
                <AlertIcon />
                Title can&apos;t be empty.
              </p>
            ) : (
              // For a keyboard, which a touch screen has no use for.
              <p className="text-[12.5px] text-muted max-[720px]:hidden [@media(hover:none)]:hidden">
                <kbd className={KBD}>Enter</kbd> to save ·{" "}
                <kbd className={KBD}>Esc</kbd> to cancel
              </p>
            )}
          </div>
          {/* Save is on top on a phone, and last in a row from the left. */}
          <div className="flex flex-col-reverse gap-2 min-[720px]:flex-row min-[720px]:gap-2.5">
            <Button
              variant="secondary"
              onClick={onClose}
              className={EDIT_BUTTON}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={unchanged} className={SAVE_BUTTON}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
