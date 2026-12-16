"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  CloseIcon,
  InfoIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
import { entryNoun, MAX_ENTRIES } from "@/lib/customMedia";
import { numberAfter, readEntryNumber } from "@/lib/entryNumber";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { Marquee } from "@/components/ui/Marquee";

// The next whole number, even after a decimal one.
const nextNumber = (entries: Entry[]) =>
  Math.floor(Math.max(0, ...entries.map((entry) => entry.number ?? 0))) + 1;

/** "Add episode" for one season or list. Stays open to add several. */
export function AddEntry({
  type,
  season,
  entries,
  groupName,
  part = "both",
  compact = false,
  open: openProp,
  onOpenChange,
}: {
  type: MediaType;
  season?: number;
  entries: Entry[];
  groupName: string;
  /** Which piece to draw: the button, the form, or both as one. */
  part?: "trigger" | "form" | "both";
  /** The button drawn small, to sit in a season's header. */
  compact?: boolean;
  /** Controlled by a parent, which can draw the button and the form apart. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const editing = useEntryEditing();
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => (onOpenChange ?? setOpenState)(next);
  const [number, setNumber] = useState(() => String(nextNumber(entries)));
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  // What was added since the form opened, newest first.
  const [added, setAdded] = useState<string[]>([]);
  const formId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  // Picking to delete closes an open form; it opens again only when asked.
  const selecting = Boolean(editing?.selection);
  useEffect(() => {
    if (selecting && open) setOpen(false);
    // Only when picking starts, not on every change to the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selecting]);
  if (!editing) return null;

  const noun = entryNoun(type);

  const start = () => {
    setNumber(String(nextNumber(entries)));
    setTitle("");
    setError("");
    setAdded([]);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    // The trigger comes back on the next render.
    requestAnimationFrame(() => trigger.current?.focus());
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = readEntryNumber(number);
    let problem = "";
    if (value === undefined) {
      problem = `Enter the ${noun} number, such as 12 or 12.1.`;
    } else if (entries.some((entry) => entry.number === value)) {
      problem = `${groupName} already has ${noun} ${value}.`;
    } else if (editing.all.length >= MAX_ENTRIES) {
      problem = `A title can hold up to ${MAX_ENTRIES}.`;
    }
    setError(problem);
    if (problem || value === undefined) return;

    editing.add(season, value, title.trim());
    setAdded((now) =>
      [
        season !== undefined
          ? `S${season} · E${value}`
          : `${noun[0].toUpperCase()}${noun.slice(1)} ${value}`,
        ...now,
      ].slice(0, 3),
    );
    setNumber(String(numberAfter(value)));
    setTitle("");
  };

  if (!open) {
    if (part === "form") return null;
    // While entries are picked to delete, there is nothing to add.
    if (editing.selection) return null;
    const button = (
      <button
        ref={trigger}
        type="button"
        aria-label={`Add ${noun}: ${groupName}`}
        onClick={start}
        className={cn(
          "flex items-center justify-center gap-2.5 font-semibold text-accent-hover transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-accent-soft focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none",
          compact
            ? // In a season's header: a small solid button.
              "h-9 shrink-0 gap-1 rounded-[12px] bg-surface px-2.5 text-[13px] shadow-[inset_0_0_0_1px_var(--accent-line)] min-[720px]:gap-1.5 min-[720px]:px-3.5 [&_svg]:size-3.5"
            : "h-11 w-full rounded-[16px] border-[1.5px] border-dashed border-accent/30 bg-transparent text-[12px] min-[720px]:h-14 min-[720px]:text-[14.5px]",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex items-center justify-center",
            !compact && "size-7 rounded-[9px] bg-accent-soft [&_svg]:size-4",
          )}
        >
          <PlusIcon />
        </span>
        {compact ? `${noun[0].toUpperCase()}${noun.slice(1)}` : `Add ${noun}`}
      </button>
    );
    return compact ? button : <div className="px-3 py-2.5">{button}</div>;
  }
  if (part === "trigger") return null;

  const value = readEntryNumber(number);
  // What will be added, following the Number field as you change it.
  const label =
    value === undefined
      ? undefined
      : season !== undefined
        ? `S${season} · E${value}`
        : `${noun[0].toUpperCase()}${noun.slice(1)} ${value}`;
  const { done } = progressWords(type);
  const unmarked = done === "read" ? "unread" : `not ${done}`;
  const heading =
    season !== undefined ? `Add ${noun} to ${groupName}` : `Add ${noun}`;
  // The small names on the chips of what was added in this sitting.
  const chip = (text: string) =>
    noun === "chapter" ? text.replace("Chapter ", "Ch. ") : text;
  // Steps by the last place written, as Add does: 552.2 after 552.1.
  const step = (direction: 1 | -1) => {
    if (value === undefined) return setNumber("1");
    const places = String(value).split(".")[1]?.length ?? 0;
    const by = 1 / 10 ** places;
    const next = Math.round((value + direction * by) * 100) / 100;
    setNumber(String(Math.max(direction < 0 ? 1 : 0, next)));
  };
  const field =
    "rounded-[12px] bg-raised shadow-[inset_0_0_0_1px_var(--border)] transition-shadow duration-(--dur-fast) focus-within:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] motion-reduce:transition-none";
  const stepper =
    "flex h-9 w-10 shrink-0 items-center justify-center rounded-[9px] bg-hover text-secondary transition-colors duration-(--dur-fast) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-[34px] [&_svg]:size-3.5";

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && close()}
      role="group"
      aria-labelledby={`${formId}-title`}
      className="mb-2 rounded-[16px] bg-accent-soft p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] min-[720px]:p-4"
    >
      <div className="mb-3.5 flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-raised text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] [&_svg]:size-4"
        >
          <PlusIcon />
        </span>
        <h3
          id={`${formId}-title`}
          className="min-w-0 flex-1 text-[15px] font-bold text-accent-hover"
        >
          <Marquee>{heading}</Marquee>
        </h3>
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="flex size-11 shrink-0 items-center justify-center rounded-[10px] text-muted transition-colors duration-(--dur-fast) outline-none hover:bg-raised/70 focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-8 [&_svg]:size-4"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="flex flex-col gap-3 min-[720px]:flex-row min-[720px]:items-end">
        <div className="min-[720px]:w-[172px] min-[720px]:shrink-0">
          <label
            htmlFor={`${formId}-number`}
            className="mb-1.5 block text-[12.5px] font-semibold text-secondary"
          >
            Number
          </label>
          <div className={cn("flex h-11 items-center px-1", field)}>
            <button
              type="button"
              aria-label="Decrease number"
              onClick={() => step(-1)}
              className={stepper}
            >
              <MinusIcon />
            </button>
            <input
              id={`${formId}-number`}
              inputMode="decimal"
              autoFocus
              value={number}
              onChange={(event) => setNumber(event.target.value.trim())}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${formId}-error` : undefined}
              className="min-w-0 flex-1 bg-transparent text-center text-base font-semibold text-primary tabular-nums outline-none"
            />
            <button
              type="button"
              aria-label="Increase number"
              onClick={() => step(1)}
              className={stepper}
            >
              <PlusIcon />
            </button>
          </div>
          {error && (
            <p
              id={`${formId}-error`}
              role="alert"
              className="mt-1.5 text-caption text-danger"
            >
              {error}
            </p>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <label
            htmlFor={`${formId}-title-field`}
            className="mb-1.5 block text-[12.5px] font-semibold text-secondary"
          >
            Title <span className="font-medium text-muted">(optional)</span>
          </label>
          <div className={cn("h-11", field)}>
            <input
              id={`${formId}-title-field`}
              maxLength={160}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={
                noun === "chapter" ? "e.g. The Final Test" : "e.g. Finale"
              }
              className="size-full min-w-0 rounded-[12px] bg-transparent px-3.5 text-base font-medium text-primary outline-none placeholder:text-muted min-[720px]:text-[15px]"
            />
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-col-reverse gap-3 min-[720px]:flex-row min-[720px]:items-center">
        <p
          aria-live="polite"
          className="flex min-w-0 flex-1 items-start gap-1.5 text-[12.5px] text-secondary max-[720px]:justify-center max-[720px]:text-center [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0"
        >
          <span aria-hidden="true" className="max-[720px]:hidden">
            <InfoIcon />
          </span>
          <span>
            {label ? (
              <>
                Adds <b className="font-semibold text-accent-hover">{label}</b>{" "}
                as {unmarked}.
              </>
            ) : (
              <>Enter a number such as 12 or 12.1.</>
            )}
            <span className="max-[720px]:hidden">
              {" "}
              The form stays open for the next one.
            </span>
          </span>
        </p>
        <Button
          variant="secondary"
          onClick={close}
          className="h-[46px] min-h-0 w-full rounded-[12px] bg-raised px-4 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--border)] hover:bg-hover min-[720px]:h-10 min-[720px]:w-auto"
        >
          Done
        </Button>
        <Button
          type="submit"
          disabled={value === undefined}
          className="h-[46px] min-h-0 w-full rounded-[12px] px-[18px] text-sm font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-10 min-[720px]:w-auto [&_svg]:size-4"
        >
          <span aria-hidden="true" className="max-[720px]:hidden">
            <PlusIcon />
          </span>
          Add {noun}
        </Button>
      </div>

      {added.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-accent/30 pt-3 text-[12.5px] text-secondary">
          Just added
          {added.map((text) => (
            <span
              key={text}
              className="inline-flex h-6 items-center gap-1 rounded-full bg-raised px-[9px] text-xs font-semibold text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] [&_svg]:size-3"
            >
              <CheckIcon />
              {chip(text)}
            </span>
          ))}
        </div>
      )}
    </form>
  );
}
