import { useId, type ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const FOCUS = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

const TILE = {
  accent: "bg-(--soft) text-accent",
  neutral: "bg-hover text-secondary",
  danger: "bg-pick/10 text-pick",
} as const;

/** A small count, as on the summary chips and the section titles. */
export function CountBadge({
  count,
  solid = false,
}: {
  count: number;
  solid?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[7px] px-1.5 text-[11.5px] font-bold",
        solid
          ? "bg-accent text-on-accent"
          : "bg-surface text-primary shadow-[inset_0_0_0_1px_var(--border)]",
      )}
    >
      {count}
    </span>
  );
}

/** One of the summary chips: a number and what it counts. */
export function SummaryChip({
  count,
  label,
  accent = false,
}: {
  count: number;
  label: string;
  accent?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[34px] items-center gap-2 rounded-[12px] pr-3 pl-1.5 text-[13px] font-semibold",
        accent ? "bg-(--soft) text-accent-hover" : "bg-hover text-primary",
      )}
    >
      <CountBadge count={count} solid={accent} />
      {label}
    </span>
  );
}

/**
 * A card for one kind of change: a tile, the title with its count, a line of
 * help and, on the right (under the text on a phone), what can be done to all.
 */
export function UpdatesSection({
  tone,
  icon,
  title,
  count,
  help,
  action,
  children,
}: {
  tone: keyof typeof TILE;
  icon: ReactNode;
  title: string;
  /** Left out for a section that is one thing to answer, not a list. */
  count?: number;
  help: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  const heading = useId();
  return (
    <section
      aria-labelledby={heading}
      className="rounded-[20px] border border-border bg-hover/50 p-3.5"
    >
      <div className="mb-2.5 flex flex-wrap items-start gap-x-2.5 gap-y-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-[11px] [&_svg]:size-[18px]",
            TILE[tone],
          )}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1 basis-[200px]">
          <h3
            id={heading}
            className="flex items-center gap-2 text-[15px] font-bold text-primary"
          >
            {title}
            {count !== undefined && <CountBadge count={count} />}
          </h3>
          <p className="text-[13px] text-muted">{help}</p>
        </div>
        {action && (
          <div className="flex gap-2 max-sm:basis-full max-sm:pl-[46px] [&>*]:max-sm:flex-1">
            {action}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

/** One title as a row: its poster, name, a type chip and the year or count. */
export function UpdateRow({
  name,
  posterUrl,
  chip,
  detail,
  fresh = false,
  note,
  select,
}: {
  name: string;
  posterUrl?: string;
  chip?: string;
  detail?: string;
  /** A title the viewer doesn't have yet. */
  fresh?: boolean;
  /** An extra line, such as the episodes added. */
  note?: string;
  /** Given, the whole row is a checkbox. */
  select?: { checked: boolean; onChange: () => void };
}) {
  const body = (
    <>
      {select && (
        <>
          <input
            type="checkbox"
            checked={select.checked}
            onChange={select.onChange}
            aria-label={name}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={cn(
              "flex size-[22px] shrink-0 items-center justify-center rounded-[7px] border-[1.5px] border-field/60 peer-focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-3.5",
              select.checked && "border-accent bg-accent text-on-accent",
            )}
          >
            {select.checked && <CheckIcon />}
          </span>
        </>
      )}
      <span className="h-[58px] w-10 shrink-0 overflow-hidden rounded-[9px] bg-hover shadow-[0_0_0_1px_var(--border)]">
        {posterUrl && (
          <Poster
            id={name}
            title={name}
            src={posterUrl}
            className="aspect-auto size-full rounded-none"
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] font-semibold text-primary">
          {name}
        </span>
        {(chip || detail || fresh) && (
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-muted">
            {chip && (
              <span className="inline-flex h-[22px] items-center rounded-[8px] bg-hover px-2 text-[12px] font-semibold text-secondary">
                {chip}
              </span>
            )}
            {detail && <span>{detail}</span>}
            {fresh && (
              <span className="inline-flex h-[22px] items-center rounded-[7px] bg-(--soft2) px-2 text-[11px] font-bold text-accent-hover">
                NEW
              </span>
            )}
          </span>
        )}
        {note && (
          <span className="mt-0.5 block text-[12.5px] text-muted">{note}</span>
        )}
      </span>
    </>
  );
  const row =
    "flex min-h-[74px] items-center gap-3 rounded-[16px] bg-surface py-2 pr-3 pl-2.5 shadow-[0_0_0_1px_var(--border)]";
  return select ? (
    <label
      className={cn(
        row,
        "cursor-pointer",
        FOCUS,
        select.checked && "bg-(--soft) shadow-[0_0_0_1.5px_var(--accent)]",
      )}
    >
      {body}
    </label>
  ) : (
    <div className={row}>{body}</div>
  );
}
