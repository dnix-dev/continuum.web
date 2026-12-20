import { useEffect, useRef } from "react";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  CloseIcon,
  RefreshIcon,
  WarningIcon,
} from "@/components/ui/icons";
import { Choice, Figure } from "./ChapterConfirm";
import { confirmChoices } from "./confirmChoices";
import { SHEET_BUTTON } from "./SheetHeader";
import type { ChapterFields } from "./useChapterFields";

const CHOICE = "mb-0 max-sm:min-h-[52px] @max-[480px]:min-h-14";

/** The check on an unusual total, laid out wide for a list row. */
export function ChapterConfirmRow({
  fields,
  adding,
  onAdd,
  onCancel,
}: {
  fields: ChapterFields;
  adding: boolean;
  onAdd: (chapters: number, read?: number) => void;
  onCancel: () => void;
}) {
  const choices = confirmChoices(fields, onAdd);
  const { number, count, lower, read, hidden } = choices;
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => primary.current?.focus({ preventScroll: true }), []);

  return (
    <div
      // The marker lets the row lay itself out around this step.
      data-confirm-row
      role="group"
      aria-label="Confirm chapters"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onCancel();
        }
      }}
      className="flex min-w-0 flex-col gap-2.5"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back"
          disabled={adding}
          onClick={() => fields.setConfirming(false)}
          className={SHEET_BUTTON}
        >
          <ChevronLeftIcon />
        </button>
        <span
          aria-hidden="true"
          className="flex size-[30px] shrink-0 items-center justify-center rounded-[10px] bg-(--ending-bg) text-(--ending-icon) shadow-[inset_0_0_0_1px_var(--ending-border)] [&_svg]:size-4"
        >
          <WarningIcon />
        </span>
        <p
          role="alert"
          className="min-w-0 flex-1 text-[14.5px] leading-tight font-bold text-primary"
        >
          {choices.question}
        </p>
        <button
          type="button"
          aria-label="Close"
          disabled={adding}
          onClick={onCancel}
          className={SHEET_BUTTON}
        >
          <CloseIcon />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
        <div className="flex w-[230px] shrink-0 items-center justify-between gap-2 rounded-[12px] bg-hover px-3.5 py-2 whitespace-nowrap shadow-[inset_0_0_0_1px_var(--border)] @max-[480px]:w-full">
          <Figure value={count} label="listed" />
          <span aria-hidden="true" className="flex text-muted [&_svg]:size-4">
            <ArrowRightIcon />
          </span>
          <Figure
            value={number}
            label="you set"
            className="text-right"
            numberClassName="text-(--ending-ink)"
          />
        </div>
        <p className="min-w-0 flex-1 basis-[200px] text-[12.5px] leading-[1.45] text-secondary @max-[480px]:basis-full">
          {lower
            ? `Keep all ${count} and mark ${read} as read, or add with ${number} and hide ${hidden}.`
            : `Use the ${count} listed, or add with ${number}, ${number - count} more than listed.`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 @max-[480px]:grid-cols-1">
        <Choice
          ref={primary}
          disabled={adding}
          onClick={choices.keep}
          {...choices.keepWords}
          className={`${CHOICE} shadow-[0_6px_16px_-4px_var(--glow)]`}
          detailClassName="opacity-85"
        />
        <Choice
          variant="soft"
          disabled={adding}
          onClick={choices.add}
          {...choices.addWords}
          className={CHOICE}
          detailClassName="text-muted"
        />
      </div>

      {lower && (
        <p className="flex items-center justify-center gap-1.5 text-[11.5px] leading-[1.4] text-muted [&_svg]:size-[13px] [&_svg]:shrink-0">
          <RefreshIcon />
          Restore via Check updates
        </p>
      )}
    </div>
  );
}
