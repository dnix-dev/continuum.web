"use client";

import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react";
import { PencilIcon, TextIcon, UsersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  descriptionParagraphs,
  flowDescription,
  tidyDescription,
} from "@/lib/descriptionText";

/** The card's shell and tile, shared by the editor and the empty state. */
export const CARD_SHELL =
  "rounded-[20px] border border-border bg-surface px-[18px] pt-4 pb-3.5 max-sm:px-3.5 max-sm:pt-3.5 max-sm:pb-3";

export function CardTile() {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-(--soft) text-accent [&_svg]:size-[17px]"
    >
      <TextIcon />
    </span>
  );
}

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
      Shown to people you share with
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
    plain = false,
  }: {
    text: string;
    /** A heading for the card; "About this group" when it can be edited. */
    title?: string;
    /** Given, the header has an edit button. */
    onEdit?: () => void;
    showVisibilityPill?: boolean;
    /** Just the words and the toggle: no card around them. */
    plain?: boolean;
  },
  editButton: Ref<HTMLButtonElement>,
) {
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const tidy = tidyDescription(text);
  const heading = title ?? "About this group";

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
      aria-label={heading}
      className={cn("min-w-0", !plain && CARD_SHELL)}
    >
      {!plain && (
        <div className="flex items-center gap-2.5">
          <CardTile />
          <h2 className="min-w-0 flex-1 text-[15px] font-bold text-primary max-sm:text-[14.5px]">
            {heading}
          </h2>
          {onEdit && (
            <button
              ref={editButton}
              type="button"
              onClick={onEdit}
              aria-label="Edit description"
              className={cn(
                "relative flex size-9 shrink-0 items-center justify-center rounded-[12px] text-muted transition-colors duration-(--dur-fast) ease-(--ease) after:absolute after:-inset-1 hover:bg-hover hover:text-primary motion-reduce:transition-none [&_svg]:size-[18px]",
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
          "text-[14.5px] [overflow-wrap:anywhere] text-secondary",
          plain
            ? "max-w-[640px] leading-[1.6]"
            : "mt-2 max-w-[760px] pl-[42px] leading-[1.6] max-sm:pl-0",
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
        <div
          className={cn(
            "mt-2.5 flex flex-wrap items-center gap-2.5",
            !plain && "pl-[42px] max-sm:pl-0",
          )}
        >
          {showVisibilityPill && <VisibilityPill />}
          {toggle && (
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
              aria-controls={id}
              className={cn(
                "inline-flex h-7 items-center rounded-[8px] px-2 text-[13px] font-semibold text-accent",
                plain ? "-ml-2" : "-mr-2 ml-auto",
                FOCUS,
              )}
            >
              {expanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      )}
    </section>
  );
});
