"use client";

import { useEffect, useRef } from "react";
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
import { ChapterConfirm } from "./ChapterConfirm";
import { ChapterSheet } from "./ChapterSheet";
import { LastReadField } from "./LastReadField";
import { SheetHeader } from "./SheetHeader";
import { useChapterFields } from "./useChapterFields";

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
   * that a sheet floating over the row.
   */
  row?: boolean;
  /** The words on the button, when it adds to a group too. */
  addLabel?: string;
  onAdd: (chapters: number, read?: number) => void;
  onCancel: () => void;
}) {
  const fields = useChapterFields(resultId);
  const { value, setValue, count, touched, setTouched, read, setRead } = fields;
  const { number, valid, readValid, step } = fields;
  const input = useRef<HTMLInputElement>(null);

  // The row puts the cursor in the number as soon as it is there.
  useEffect(() => {
    if (row && value !== undefined) input.current?.focus();
    // Once, when the count arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value === undefined]);

  const shownError = touched && !valid;
  const readError = readValid
    ? undefined
    : valid
      ? `Enter a number up to ${number}.`
      : "Enter a whole number.";
  const message = fields.error;
  const hint =
    count === undefined
      ? ""
      : count
        ? "Via MangaUpdates, may be off."
        : count === 0
          ? "MangaUpdates has no count. Enter the latest chapter."
          : "Couldn't get the count. Enter the latest chapter.";
  const cancel = (
    <button
      type="button"
      aria-label="Cancel"
      disabled={adding}
      onClick={onCancel}
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-hover text-secondary outline-none hover:bg-selected focus-visible:shadow-(--shadow-field-focus) [&_svg]:size-4",
        // At the end of a wide row, the same height as the number.
        "col-start-2 row-start-1 justify-self-end min-[720px]:col-start-4 min-[720px]:row-start-2 min-[720px]:size-10 min-[720px]:rounded-md min-[720px]:[&_svg]:size-[18px]",
      )}
    >
      <CloseIcon />
    </button>
  );
  if (!row) {
    return (
      <ChapterSheet
        id={resultId}
        title={title}
        fields={fields}
        adding={adding}
        addLabel={addLabel}
        onAdd={onAdd}
        onCancel={onCancel}
      />
    );
  }
  if (fields.confirming) {
    return (
      <div
        role="dialog"
        aria-label="Confirm chapters"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            onCancel();
          }
        }}
        className="flex flex-col min-[720px]:w-[260px]"
      >
        <SheetHeader
          title={title}
          disabled={adding}
          onBack={() => fields.setConfirming(false)}
          onClose={onCancel}
        />
        <ChapterConfirm
          title={title}
          fields={fields}
          adding={adding}
          onAdd={onAdd}
        />
      </div>
    );
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);
        if (!valid || !readValid) return;
        if (fields.unusual) fields.setConfirming(true);
        else onAdd(...fields.answer);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onCancel();
        }
      }}
      role="group"
      aria-label={`Add ${title}`}
      // One column below 720px; from there one line: the number with its label
      // above, then the hint, the button and the X.
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 min-[720px]:grid-cols-[auto_auto_auto_auto] min-[720px]:gap-x-3.5 min-[720px]:gap-y-[5px]"
    >
      <p className="col-start-1 row-start-1 min-w-0 truncate text-[14px] font-bold text-primary min-[720px]:hidden">
        {title}
      </p>
      {cancel}
      <label
        htmlFor={`chapters-${resultId}`}
        className="col-span-2 row-start-2 text-[12.5px] font-semibold text-primary min-[720px]:col-span-1 min-[720px]:col-start-1 min-[720px]:row-start-1"
      >
        Chapters published
      </label>
      {value === undefined ? (
        <div
          role="status"
          aria-label="Getting the chapter count"
          className="col-span-2 row-start-3 min-[720px]:col-span-1 min-[720px]:col-start-1 min-[720px]:row-start-2 min-[720px]:w-[176px]"
        >
          <Skeleton className="h-12 rounded-md min-[720px]:h-11" />
        </div>
      ) : (
        <div
          className={cn(
            "grid items-center rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--border)] transition-shadow duration-150 motion-reduce:transition-none",
            "col-span-2 row-start-3 h-12 grid-cols-[48px_minmax(0,1fr)_48px] min-[720px]:col-span-1 min-[720px]:col-start-1 min-[720px]:row-start-2 min-[720px]:h-11 min-[720px]:w-[176px] min-[720px]:grid-cols-[40px_96px_40px]",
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
            HINT_PLACE,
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
              HINT_PLACE,
            )}
          >
            <InfoIcon />
            {hint}
          </p>
        )
      )}
      <LastReadField
        id={`read-${resultId}`}
        value={read}
        error={readError}
        onChange={setRead}
        className="col-span-2 row-start-5 min-[720px]:col-span-1 min-[720px]:col-start-1 min-[720px]:row-start-3 min-[720px]:w-[176px]"
      />
      <Button
        type="submit"
        disabled={adding || value === undefined || !valid || !readValid}
        className={cn(
          "min-h-11 w-full justify-center text-[14px] font-semibold whitespace-nowrap",
          "col-span-2 row-start-6 min-h-12 min-[720px]:col-span-1 min-[720px]:col-start-3 min-[720px]:row-start-2 min-[720px]:min-h-11 min-[720px]:w-auto min-[720px]:px-5",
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
