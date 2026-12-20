import { useEffect, useRef, type ComponentProps } from "react";
import { Button } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  RefreshIcon,
  WarningIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { ChapterFields } from "./useChapterFields";

/** "Is that the total you meant?", with the fix one press away. */
export function ChapterConfirm({
  title,
  fields,
  adding,
  onAdd,
}: {
  title: string;
  fields: ChapterFields;
  adding: boolean;
  onAdd: (chapters: number, read?: number) => void;
}) {
  const { number } = fields;
  const count = fields.count ?? 0;
  const lower = number < count;
  // A lower number with nothing read is usually where someone has got to.
  const read = Number(fields.read) || (lower ? number : undefined);
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => primary.current?.focus({ preventScroll: true }), []);

  const keep = () => {
    if (!read || read <= count) return onAdd(count, read);
    // What was read no longer fits, so back to the numbers to fix it.
    fields.setValue(String(count));
    fields.setConfirming(false);
  };
  const one = number + 1 === count;
  const range = one ? `${count}` : `${number + 1}–${count}`;

  return (
    // The marker lets the card's sheet fit itself to this step.
    <div data-confirm className="flex min-w-0 flex-col">
      <p className="mt-2.5 truncate text-[11.5px] font-semibold text-muted">
        {title}
      </p>
      <div role="alert" className="mt-1.5 flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex size-[30px] shrink-0 items-center justify-center rounded-[10px] bg-(--ending-bg) text-(--ending-icon) shadow-[inset_0_0_0_1px_var(--ending-border)] [&_svg]:size-4"
        >
          <WarningIcon />
        </span>
        <p className="min-w-0 text-[14px] leading-[1.25] font-bold text-primary">
          {lower
            ? `Only ${number} of ${count} chapters?`
            : `${number} chapters, not ${count}?`}
        </p>
      </div>
      <div className="mt-2.5 mb-3 flex items-center justify-between gap-2 rounded-[12px] bg-hover px-3 py-2 whitespace-nowrap shadow-[inset_0_0_0_1px_var(--border)]">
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
      <Choice
        ref={primary}
        disabled={adding}
        onClick={keep}
        label={lower ? `Keep ${count}` : `Use ${count}`}
        detail={lower ? `I've read ${read}` : "As listed"}
        aria-label={lower ? `Keep ${count}, I've read ${read}` : undefined}
        className="shadow-[0_6px_16px_-4px_var(--glow)]"
        detailClassName="opacity-85"
      />
      <Choice
        variant="soft"
        disabled={adding}
        onClick={() => onAdd(...fields.answer)}
        label={`Add with ${number}`}
        detail={
          lower
            ? `Hides ${one ? "chapter" : "chapters"} ${range}`
            : `${number - count} more than listed`
        }
        aria-label={
          lower
            ? `Add with ${number}, hides ${one ? `chapter ${count}` : `chapters ${number + 1} to ${count}`}`
            : undefined
        }
        detailClassName="text-muted"
      />
      {lower && (
        <p className="mt-1 flex items-start justify-center gap-1.5 text-[11.5px] leading-[1.4] text-muted [&_svg]:mt-px [&_svg]:size-[13px] [&_svg]:shrink-0">
          <RefreshIcon />
          Restore via Check updates
        </p>
      )}
    </div>
  );
}

/** One of the two totals being compared. */
function Figure({
  value,
  label,
  className,
  numberClassName = "text-primary",
}: {
  value: number;
  label: string;
  className?: string;
  numberClassName?: string;
}) {
  return (
    <p className={className}>
      <span
        className={cn(
          "block text-[18px] leading-tight font-bold",
          numberClassName,
        )}
      >
        {value}
      </span>
      <span className="block text-[10.5px] font-semibold text-muted">
        {label}
      </span>
    </p>
  );
}

/** A button of two lines: what it does, and what comes of it. */
function Choice({
  label,
  detail,
  className,
  detailClassName,
  ...props
}: ComponentProps<typeof Button> & {
  label: string;
  detail: string;
  detailClassName: string;
}) {
  return (
    <Button
      className={cn(
        "mb-2 min-h-[52px] w-full flex-col gap-px rounded-[12px] px-2 py-1.5 text-center leading-tight outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:min-h-14",
        className,
      )}
      {...props}
    >
      <span className="text-[14px] font-bold">{label}</span>
      <span className={cn("text-[11.5px] font-medium", detailClassName)}>
        {detail}
      </span>
    </Button>
  );
}
