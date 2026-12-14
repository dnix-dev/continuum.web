"use client";

import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react";
import { CopiedFrom } from "@/components/group/CopiedFrom";
import {
  ChevronDownIcon,
  ItalicIIcon,
  PencilIcon,
  TextIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { descriptionParagraphs, tidyDescription } from "@/lib/descriptionText";

/** The card's shell and tile, shared by the editor and the empty state. */
export const CARD_SHELL =
  "rounded-[20px] border border-border bg-surface px-[18px] pt-4 pb-3.5 max-sm:px-3.5 max-sm:pt-3.5 max-sm:pb-3";

export function CardTile({ info = false }: { info?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-[10px] text-accent",
        // The slanted "i" stands alone, bigger, with nothing behind it.
        info
          ? "max-[1024.98px]:-translate-y-0.5 [&_svg]:size-7 max-[1024.98px]:[&_svg]:size-6"
          : "bg-(--soft) [&_svg]:size-[17px]",
      )}
    >
      {info ? <ItalicIIcon /> : <TextIcon />}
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
    creator,
    copied = false,
    creatorBelow = false,
  }: {
    text: string;
    /** A heading for the card; "About this group" when it can be edited. */
    title?: string;
    /** Given, the header has an edit button. */
    onEdit?: () => void;
    showVisibilityPill?: boolean;
    /** Just the words and the toggle: no card around them. */
    plain?: boolean;
    /** Whose group this was copied from, said in the card's last row. */
    creator?: { label: string; name: string; picture?: { src: string } };
    /** A copied group: below a phone, "Show more" gets its own row. */
    copied?: boolean;
    /** The creator is named elsewhere on a wide screen, so not in the card. */
    creatorBelow?: boolean;
  },
  editButton: Ref<HTMLButtonElement>,
) {
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const tidy = tidyDescription(text);
  const heading = title ?? (copied ? "About" : "About this group");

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
  // "Show more" sits at the end of the last line; "Show less" goes below.
  const inline = !expanded && truncated;
  // The closed toggle is at the end of the last line, so the row below
  // has one only when the text is open, or on a phone for a copied group.
  const rowToggle = toggle && (!inline || copied);
  const footer = showVisibilityPill || rowToggle;

  return (
    <section
      aria-label={heading}
      className={cn("min-w-0", !plain && CARD_SHELL)}
    >
      {!plain && (
        <div className="flex items-center gap-2.5">
          <CardTile info={copied} />
          <h2
            className={cn(
              "min-w-0 flex-1 text-[15px] font-bold text-primary max-[819.98px]:text-[13px] max-sm:text-[12.5px]",
              // A followed group's card has no heading: the words come first.
              copied && "sr-only",
            )}
          >
            {heading}
          </h2>
          {creator && (
            <span
              className={cn(
                "ml-auto flex min-w-0",
                creatorBelow && "@min-[514px]:hidden",
              )}
            >
              <CopiedFrom
                label={creator.label}
                name={creator.name}
                picture={creator.picture}
              />
            </span>
          )}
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
      <div className="relative">
        <div
          ref={body}
          id={id}
          className={cn(
            "text-[14.5px] [overflow-wrap:anywhere] text-secondary",
            plain
              ? "leading-[1.6]"
              : cn(
                  "mt-2 max-w-[760px] pl-[42px] leading-[1.6] max-sm:pl-0",
                  // Beside the icon on the row the heading had. On a desktop
                  // every line is set in from it; below, only the first, and the
                  // rest run full width under the icon.
                  copied &&
                    "max-[1024.98px]:pl-0 @min-[514px]:-mt-[30px] @min-[514px]:pt-[3px] @min-[514px]:max-[1024.98px]:before:float-left @min-[514px]:max-[1024.98px]:before:h-[23px] @min-[514px]:max-[1024.98px]:before:w-[42px] @min-[514px]:max-[1024.98px]:before:content-['']",
                ),
            !expanded && (plain ? "line-clamp-2" : "line-clamp-3"),
          )}
        >
          {descriptionParagraphs(tidy).map((lines, at) => (
            <p key={at} className={cn(at > 0 && "mt-2")}>
              {lines.flatMap((line, index) =>
                index === 0 ? [line] : [<br key={index} />, line],
              )}
            </p>
          ))}
        </div>
        {inline && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            aria-controls={id}
            className={cn(
              "absolute right-0 bottom-0 bg-[linear-gradient(to_right,transparent,var(--surface)_1.5rem)] pl-9 text-[14.5px] leading-[1.6] font-semibold text-accent",
              copied && "@max-[513.98px]:hidden",
              FOCUS,
            )}
          >
            Show more
          </button>
        )}
      </div>
      {footer && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-2.5",
            plain ? "mt-0.5" : "mt-2.5",
            !plain && "pl-[42px] max-sm:pl-0",
            // Open or closed, a phone has the toggle here; above it the
            // closed toggle is at the end of the last line.
            copied && !expanded && !showVisibilityPill && "@min-[514px]:hidden",
          )}
        >
          {showVisibilityPill && <VisibilityPill />}
          {rowToggle && (
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
              aria-controls={id}
              className={cn(
                "inline-flex h-7 items-center rounded-[8px] px-2 text-[13px] font-semibold text-accent",
                plain ? "-ml-2" : "-mr-2 ml-auto",
                copied && "@max-[513.98px]:mr-0 @max-[513.98px]:-ml-2",
                FOCUS,
              )}
            >
              {expanded ? "Show less" : "Show more"}
              {copied && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "ml-0.5 hidden transition-transform duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none @max-[513.98px]:flex [&_svg]:size-4",
                    expanded && "rotate-180",
                  )}
                >
                  <ChevronDownIcon />
                </span>
              )}
            </button>
          )}
        </div>
      )}
    </section>
  );
});
