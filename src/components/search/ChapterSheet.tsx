"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  AlertIcon,
  InfoIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { MAX_ENTRIES } from "@/lib/customMedia";
import { ChapterConfirm } from "./ChapterConfirm";
import { SheetHeader } from "./SheetHeader";
import type { ChapterFields } from "./useChapterFields";

const RING = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
const LABEL = "text-[11.5px] font-semibold text-secondary";
const FIELD = "rounded-[12px] bg-hover shadow-[inset_0_0_0_1px_var(--border)]";
// The wider `before` layer makes a small button a 44px target on a phone.
const STEP = `relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] bg-raised text-secondary shadow-sm hover:bg-bg disabled:cursor-not-allowed disabled:opacity-40 max-sm:size-9 max-sm:before:absolute max-sm:before:-inset-1 [&_svg]:size-4 [&_svg]:stroke-[2.6px] ${RING}`;
const CHIP = `relative inline-flex h-[26px] cursor-pointer items-center rounded-full bg-hover px-2.5 text-[11.5px] font-semibold text-secondary hover:bg-(--soft) hover:text-(--accent-strong) max-sm:before:absolute max-sm:before:-inset-y-[9px] max-sm:before:inset-x-0 ${RING}`;
const NOTE =
  "mt-1.5 flex min-w-0 items-center gap-1 text-[11.5px] [&_svg]:size-3 [&_svg]:shrink-0";
const FOCUSABLE = "button:not(:disabled), input";

/** The add sheet over a result's card: how many chapters, and how far in. */
export function ChapterSheet({
  id,
  title,
  fields,
  adding,
  addLabel,
  onAdd,
  onCancel,
}: {
  id: string;
  title: string;
  fields: ChapterFields;
  adding: boolean;
  addLabel?: string;
  onAdd: (chapters: number, read?: number) => void;
  onCancel: () => void;
}) {
  const { value, count, number, valid, read, readValid } = fields;
  const loading = value === undefined;
  const shownError = fields.touched && !valid;
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  const { confirming } = fields;
  // Focus starts inside, and moves to the number once it is there. The check
  // on an unusual number takes it for itself.
  useEffect(() => {
    if (!confirming) {
      (input.current ?? close.current)?.focus({ preventScroll: true });
    }
  }, [loading, confirming]);

  // Esc from anywhere closes it; a press outside doesn't, so nothing typed is
  // lost to a stray tap.
  useEffect(() => {
    if (adding) return;
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [adding, onCancel]);

  // Tab stays in the sheet.
  const trap = (event: KeyboardEvent) => {
    if (event.key !== "Tab") return;
    const all = form.current!.querySelectorAll<HTMLElement>(FOCUSABLE);
    const edge = event.shiftKey ? all[0] : all[all.length - 1];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    all[event.shiftKey ? all.length - 1 : 0]?.focus();
  };

  const note =
    count === undefined
      ? undefined
      : count
        ? "MangaUpdates · may be off"
        : count === 0
          ? "No count from source"
          : "Couldn't get the count";

  return (
    <form
      ref={form}
      noValidate
      role="dialog"
      aria-label={confirming ? "Confirm chapters" : `Add ${title}`}
      onKeyDown={trap}
      onSubmit={(event) => {
        event.preventDefault();
        fields.setTouched(true);
        if (!valid || !readValid) return;
        if (fields.unusual) fields.setConfirming(true);
        else onAdd(...fields.answer);
      }}
      className="flex flex-1 flex-col"
    >
      <SheetHeader
        title={title}
        disabled={adding}
        onBack={confirming ? () => fields.setConfirming(false) : undefined}
        onClose={onCancel}
        closeRef={close}
      />

      {confirming ? (
        <ChapterConfirm
          title={title}
          fields={fields}
          adding={adding}
          onAdd={onAdd}
        />
      ) : (
        <>
          <label
            htmlFor={`chapters-${id}`}
            className={cn(LABEL, "mt-3 mb-[5px]")}
          >
            Chapters published
          </label>
          {loading ? (
            <div role="status" aria-label="Getting the chapter count">
              <Skeleton className="h-10 rounded-[12px] max-sm:h-11" />
            </div>
          ) : (
            <div
              className={cn(
                "flex h-10 items-center gap-1 p-1 focus-within:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)] max-sm:h-11",
                FIELD,
                shownError && "shadow-[inset_0_0_0_1px_var(--danger)]",
              )}
            >
              <button
                type="button"
                aria-label="Decrease chapters"
                disabled={adding || !valid || number <= 1}
                onClick={() => fields.step(-1)}
                className={STEP}
              >
                <MinusIcon />
              </button>
              <input
                ref={input}
                id={`chapters-${id}`}
                inputMode="numeric"
                autoComplete="off"
                value={value}
                aria-invalid={shownError || undefined}
                aria-describedby={`chapters-${id}-note`}
                onChange={(event) => {
                  fields.setValue(event.target.value.trim());
                  fields.setTouched(true);
                }}
                onBlur={() => fields.setTouched(true)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowUp" && event.key !== "ArrowDown")
                    return;
                  event.preventDefault();
                  fields.step(event.key === "ArrowUp" ? 1 : -1);
                }}
                className="h-full w-full min-w-0 flex-1 bg-transparent text-center text-[16px] font-bold text-primary outline-none"
              />
              <button
                type="button"
                aria-label="Increase chapters"
                disabled={adding || (valid && number >= MAX_ENTRIES)}
                onClick={() => fields.step(1)}
                className={STEP}
              >
                <PlusIcon />
              </button>
            </div>
          )}
          {shownError ? (
            <p
              id={`chapters-${id}-note`}
              role="alert"
              className={cn(NOTE, "font-semibold text-danger")}
            >
              <AlertIcon />
              <span className="min-w-0">{fields.error}</span>
            </p>
          ) : (
            note && (
              <p
                id={`chapters-${id}-note`}
                title={note}
                className={cn(NOTE, "text-muted")}
              >
                <InfoIcon />
                <span className="min-w-0 truncate">{note}</span>
              </p>
            )
          )}

          <div className="mt-3 mb-[5px] flex items-baseline justify-between gap-2">
            <label
              htmlFor={`read-${id}`}
              className={cn(LABEL, "min-w-0 truncate")}
            >
              Last chapter read
            </label>
            <span className="shrink-0 text-[11.5px] text-muted">Optional</span>
          </div>
          <input
            id={`read-${id}`}
            inputMode="numeric"
            autoComplete="off"
            placeholder="None yet"
            value={read}
            aria-invalid={!readValid || undefined}
            aria-describedby={readValid ? undefined : `read-${id}-error`}
            onChange={(event) =>
              fields.setRead(event.target.value.replace(/\D/g, ""))
            }
            className={cn(
              "h-10 w-full min-w-0 shrink-0 px-3 text-[14px] font-semibold text-primary outline-none placeholder:font-normal placeholder:text-muted focus:bg-surface focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)] max-sm:h-11",
              FIELD,
              !readValid &&
                "shadow-[inset_0_0_0_1px_var(--danger),0_0_0_3px_color-mix(in_srgb,var(--danger)_14%,transparent)] focus:shadow-[inset_0_0_0_1px_var(--danger),0_0_0_3px_color-mix(in_srgb,var(--danger)_14%,transparent)]",
            )}
          />
          {!readValid ? (
            <p
              id={`read-${id}-error`}
              role="alert"
              className={cn(NOTE, "font-semibold text-danger")}
            >
              <AlertIcon />
              <span className="min-w-0">Can&apos;t be above {number}</span>
            </p>
          ) : (
            <div className="mt-[7px] flex flex-wrap gap-1.5">
              {valid && (
                <button
                  type="button"
                  aria-label={`Set last read to ${number}`}
                  onClick={() => fields.setRead(String(number))}
                  className={CHIP}
                >
                  Caught up
                </button>
              )}
              <button
                type="button"
                aria-label="Set last read to 1"
                onClick={() => fields.setRead("1")}
                className={CHIP}
              >
                Chapter 1
              </button>
            </div>
          )}

          <div className="min-h-3 flex-1" />
          <Button
            type="submit"
            disabled={adding || loading || !valid || !readValid}
            className={cn(
              "min-h-10 w-full shrink-0 rounded-[12px] px-2 text-[14px] font-semibold shadow-[0_6px_16px_-4px_var(--glow)] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:bg-selected disabled:text-muted disabled:opacity-100 disabled:shadow-none max-sm:min-h-12",
              addLabel && "text-[12px]",
            )}
          >
            {adding ? "Adding…" : (addLabel ?? "Add to library")}
          </Button>
        </>
      )}
    </form>
  );
}
