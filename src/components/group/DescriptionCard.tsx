"use client";

import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PencilIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  descriptionParagraphs,
  flowDescription,
  tidyDescription,
} from "@/lib/descriptionText";

const FOCUS = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** Who sees it: said on the owner's page. */
export function VisibilityPill({
  id,
  className,
}: {
  id?: string;
  className?: string;
}) {
  return (
    <span
      id={id}
      className={cn(
        "inline-flex h-[26px] items-center gap-1.5 rounded-full bg-(--soft) px-2.5 text-[12px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-3.5",
        className,
      )}
    >
      <span aria-hidden="true" className="flex">
        <UsersIcon />
      </span>
      Shown to people you share this group with
    </span>
  );
}

/**
 * A group's description as a card: the owner's page and the shared page both
 * use it. Three lines to start, "Show more" only when the text is longer, and
 * paragraphs once open. What is drawn is tidied; what is saved is not touched.
 */
export const DescriptionCard = forwardRef(function DescriptionCard(
  {
    text,
    title,
    onEdit,
    showVisibilityPill = false,
  }: {
    text: string;
    /** A heading for the card; "About this group" when it can be edited. */
    title?: string;
    /** Given, the header has an edit button. */
    onEdit?: () => void;
    showVisibilityPill?: boolean;
  },
  editButton: Ref<HTMLButtonElement>,
) {
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const tidy = tidyDescription(text);
  const heading = title ?? (onEdit ? "About this group" : undefined);

  // Measured after drawing and whenever the width changes. Only while
  // clamped: once open, the toggle stays so it can close again.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    const measure = () => {
      if (!expanded) setTruncated(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [tidy, expanded]);

  const toggle = truncated || expanded;
  const footer = showVisibilityPill || toggle;

  return (
    <section
      aria-label={heading ?? "About this group"}
      className="min-w-0 rounded-[20px] border border-border bg-surface px-5 pt-4 pb-3.5 max-sm:px-4 max-sm:pt-3.5 max-sm:pb-3"
    >
      {heading && (
        <div className="mb-2 flex min-h-9 items-center justify-between gap-3">
          <h2 className="text-[14px] font-bold text-primary">{heading}</h2>
          {onEdit && (
            <button
              ref={editButton}
              type="button"
              onClick={onEdit}
              aria-label="Edit description"
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-hover text-primary transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-selected motion-reduce:transition-none [&_svg]:size-[18px]",
                FOCUS,
              )}
            >
              <PencilIcon />
            </button>
          )}
        </div>
      )}
      <div
        ref={body}
        id={id}
        className={cn(
          "max-w-[720px] text-[14.5px] leading-[1.65] [overflow-wrap:anywhere] text-secondary",
          !expanded && "line-clamp-3",
        )}
      >
        {expanded ? (
          descriptionParagraphs(tidy).map((lines, at) => (
            <p key={at} className={cn(at > 0 && "mt-2")}>
              {lines.flatMap((line, index) =>
                index === 0 ? [line] : [<br key={index} />, line],
              )}
            </p>
          ))
        ) : (
          <p>{flowDescription(tidy)}</p>
        )}
      </div>
      {footer && (
        <div className="mt-2.5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          {showVisibilityPill && <VisibilityPill className="self-start" />}
          {toggle && (
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
              aria-controls={id}
              className={cn(
                "-mr-2 ml-auto inline-flex h-7 items-center gap-1 self-end rounded-[8px] px-2 text-[13px] font-semibold text-accent-hover [&_svg]:size-3.5",
                FOCUS,
              )}
            >
              {expanded ? "Show less" : "Show more"}
              <span aria-hidden="true" className="flex">
                {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
              </span>
            </button>
          )}
        </div>
      )}
    </section>
  );
});
