"use client";

import { useEffect, useRef, useState } from "react";
import { fetchChapterCount } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
import {
  CloseIcon,
  InfoIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { MAX_ENTRIES } from "@/lib/customMedia";

/** A row's hint: under the number on a phone; beside it from 720px up. */
const HINT_PLACE =
  "col-span-2 row-start-4 min-[720px]:col-span-1 min-[720px]:col-start-2 min-[720px]:row-start-2 min-[720px]:w-[160px] min-[900px]:w-[230px] min-[720px]:items-center";

/**
 * Asks how many chapters there are before adding a comic or novel, with the
 * source's count filled in. A sheet that sits over a result, so it moves
 * nothing around it.
 */
export function ChapterPrompt({
  resultId,
  title,
  adding,
  onAdd,
  onCancel,
  row = false,
  addLabel,
}: {
  resultId: string;
  title: string;
  adding: boolean;
  /**
   * For a list row: from 720px up one line in the row's action space, below
   * that a sheet floating over the row, and a tap outside it cancels.
   */
  row?: boolean;
  /** The words on the button, when it adds to a group too. */
  addLabel?: string;
  onAdd: (chapters: number) => void;
  onCancel: () => void;
}) {
  // `undefined` while the source is being asked.
  const [value, setValue] = useState<string>();
  const [hint, setHint] = useState("");
  const [touched, setTouched] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let current = true;
    void fetchChapterCount(resultId)
      .catch(() => null)
      .then((count) => {
        if (!current) return;
        setValue(count ? String(count) : "");
        setHint(
          count
            ? "Via MangaUpdates, may be off."
            : count === 0
              ? "MangaUpdates has no count. Enter the latest chapter."
              : "Couldn't get the count. Enter the latest chapter.",
        );
      });
    return () => {
      current = false;
    };
  }, [resultId]);

  // The sheet puts the cursor in the number as soon as it is there.
  useEffect(() => {
    if (value !== undefined) input.current?.focus();
    // Once, when the count arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value === undefined]);

  const number = Number(value);
  const valid =
    /^\d+$/.test(value ?? "") && number >= 1 && number <= MAX_ENTRIES;
  const shownError = touched && !valid;
  const message =
    value && /^\d+$/.test(value) && number > MAX_ENTRIES
      ? `Enter a number from 1 to ${MAX_ENTRIES}.`
      : "Enter 1 or more chapters.";
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!row) return;
    // On a phone the sheet floats, so a tap outside it is a "never mind".
    const away = (event: PointerEvent) => {
      if (!window.matchMedia("(max-width: 719.98px)").matches) return;
      if (form.current && !form.current.contains(event.target as Node)) {
        onCancel();
      }
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [row, onCancel]);
  const step = (by: number) => {
    const next = Math.min(MAX_ENTRIES, Math.max(1, (valid ? number : 0) + by));
    setValue(String(next));
    setTouched(true);
  };
  const cancel = (
    <button
      type="button"
      aria-label="Cancel"
      disabled={adding}
      onClick={onCancel}
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-hover text-secondary outline-none hover:bg-selected focus-visible:shadow-(--shadow-field-focus) [&_svg]:size-4",
        // At the end of a wide row, the same height as the number.
        row &&
          "col-start-2 row-start-1 justify-self-end min-[720px]:col-start-4 min-[720px]:row-start-2 min-[720px]:size-10 min-[720px]:rounded-md min-[720px]:[&_svg]:size-[18px]",
      )}
    >
      <CloseIcon />
    </button>
  );
  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);
        if (valid) onAdd(number);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onCancel();
        }
      }}
      role="group"
      aria-label={`Add ${title}`}
      className={cn(
        // A card's sheet is one column. A row's is the same below 720px; from
        // there it is one line: the number with its label above, then the
        // hint, the button and the X.
        row
          ? "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 min-[720px]:grid-cols-[auto_auto_auto_auto] min-[720px]:gap-x-3.5 min-[720px]:gap-y-[5px]"
          : "flex flex-col gap-2",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-1.5",
          row && "col-start-1 row-start-1 min-[720px]:hidden",
        )}
      >
        <p
          className={cn(
            "min-w-0 flex-1 truncate font-bold text-primary",
            row ? "text-[14px]" : "text-[13px]",
          )}
        >
          {title}
        </p>
        {!row && cancel}
      </div>
      {row && cancel}
      <label
        htmlFor={`chapters-${resultId}`}
        className={cn(
          "text-[12.5px] font-semibold text-primary",
          row &&
            "col-span-2 row-start-2 min-[720px]:col-span-1 min-[720px]:col-start-1 min-[720px]:row-start-1",
        )}
      >
        Chapters so far
      </label>
      {value === undefined ? (
        <div
          role="status"
          aria-label="Getting the chapter count"
          className={cn(
            row &&
              "col-span-2 row-start-3 min-[720px]:col-span-1 min-[720px]:col-start-1 min-[720px]:row-start-2 min-[720px]:w-[176px]",
          )}
        >
          <Skeleton
            className={cn("rounded-md", row ? "h-12 min-[720px]:h-11" : "h-11")}
          />
        </div>
      ) : (
        <div
          className={cn(
            "grid items-center rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--border)] transition-shadow duration-150 motion-reduce:transition-none",
            row
              ? "col-span-2 row-start-3 h-12 grid-cols-[48px_minmax(0,1fr)_48px] min-[720px]:col-span-1 min-[720px]:col-start-1 min-[720px]:row-start-2 min-[720px]:h-11 min-[720px]:w-[176px] min-[720px]:grid-cols-[40px_96px_40px]"
              : "h-11 grid-cols-[36px_minmax(0,1fr)_36px]",
            "focus-within:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)]",
            shownError &&
              "shadow-[inset_0_0_0_1px_var(--danger),var(--shadow-field-invalid)] focus-within:shadow-[inset_0_0_0_1px_var(--danger),var(--shadow-field-invalid)]",
          )}
        >
          <button
            type="button"
            aria-label="Decrease chapters"
            disabled={adding || !valid || number <= 1}
            onClick={() => step(-1)}
            className="flex size-full items-center justify-center rounded-sm text-accent-hover outline-none hover:bg-hover disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent [&_svg]:size-4"
          >
            <MinusIcon />
          </button>
          <input
            ref={input}
            id={`chapters-${resultId}`}
            inputMode="numeric"
            autoComplete="off"
            value={value}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={`chapters-${resultId}-note`}
            onChange={(event) => {
              setValue(event.target.value.trim());
              setTouched(true);
            }}
            onBlur={() => setTouched(true)}
            onKeyDown={(event) => {
              if (event.key === "ArrowUp") {
                event.preventDefault();
                step(1);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                step(-1);
              }
            }}
            className="h-full w-full min-w-0 bg-transparent text-center text-[16px] font-bold text-primary outline-none"
          />
          <button
            type="button"
            aria-label="Increase chapters"
            disabled={adding || (valid && number >= MAX_ENTRIES)}
            onClick={() => step(1)}
            className="flex size-full items-center justify-center rounded-sm text-accent-hover outline-none hover:bg-hover disabled:cursor-not-allowed disabled:text-muted [&_svg]:size-4"
          >
            <PlusIcon />
          </button>
        </div>
      )}
      {shownError ? (
        <p
          id={`chapters-${resultId}-note`}
          role="alert"
          className={cn(
            "flex items-start gap-1.5 text-[12px] leading-[1.4] font-semibold text-danger [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0",
            row && HINT_PLACE,
          )}
        >
          <InfoIcon />
          {message}
        </p>
      ) : (
        hint && (
          <p
            id={`chapters-${resultId}-note`}
            className={cn(
              "flex items-start gap-1.5 text-[12px] leading-[1.4] text-secondary [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-accent",
              row && HINT_PLACE,
            )}
          >
            <InfoIcon />
            {hint}
          </p>
        )
      )}
      <Button
        type="submit"
        disabled={adding || value === undefined || !valid}
        className={cn(
          "min-h-11 w-full justify-center text-[14px] font-semibold whitespace-nowrap",
          // In a narrow card the longer words are smaller, to fit the button.
          addLabel && !row && "gap-0.5 px-2 text-[12px] [&_svg]:size-3",
          row &&
            "col-span-2 row-start-5 min-h-12 min-[720px]:col-span-1 min-[720px]:col-start-3 min-[720px]:row-start-2 min-[720px]:min-h-11 min-[720px]:w-auto min-[720px]:px-5",
        )}
      >
        {adding ? (
          "Adding…"
        ) : addLabel ? (
          <>
            <PlusIcon />
            {addLabel}
          </>
        ) : (
          "Add to library"
        )}
      </Button>
    </form>
  );
}
