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
import { CardTile, VisibilityPill } from "@/components/group/DescriptionCard";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PencilIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { descriptionParagraphs, tidyDescription } from "@/lib/descriptionText";

const FOCUS = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/**
 * The owner's view of a group's description: a header with the icon, the
 * title, who sees it and the edit button; the words under the title; and
 * "Show more" directly under them when they are longer than three lines.
 * Without an edit handler it is the creator's text: their name stands where
 * the visibility pill would, and there is no pencil.
 */
export const OwnerDescriptionCard = forwardRef(function OwnerDescriptionCard(
  {
    text,
    onEdit,
    creator,
  }: {
    text: string;
    /** Left out when the words are the creator's, not yours to change. */
    onEdit?: () => void;
    /** A copy that no longer follows, or a group you follow: whose it is. */
    creator?: { label: string; name: string; picture?: { src: string } };
  },
  editButton: Ref<HTMLButtonElement>,
) {
  const bodyId = useId();
  const titleId = useId();
  const body = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const tidy = tidyDescription(text);
  const theirs = !onEdit;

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

  return (
    <div className="@container">
      <section
        aria-labelledby={titleId}
        className="flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-5 shadow-(--shadow-info) @max-[520px]:p-4"
      >
        <div className="-mb-1.5 flex flex-wrap items-center gap-3">
          {/* The icon is as it was, in a column 40px wide, so the title and the
              words line up 52px in. */}
          <span className="flex w-10 shrink-0 justify-center">
            <CardTile />
          </span>
          <h2
            id={titleId}
            className="min-w-0 flex-1 text-[16px] font-bold text-primary"
          >
            About this group
          </h2>
          {theirs ? (
            creator && (
              // Named in the group's meta line on a wide screen, so only here
              // where that line has no room for it.
              <span className="flex min-w-0 max-[561.98px]:hidden @max-[520px]:order-3 @max-[520px]:basis-full @min-[514px]:hidden">
                <CopiedFrom
                  label={creator.label}
                  name={creator.name}
                  picture={creator.picture}
                />
              </span>
            )
          ) : (
            <>
              <VisibilityPill className="h-7 @max-[520px]:order-3 @max-[520px]:w-full @max-[520px]:basis-full @max-[520px]:justify-start" />
              <button
                ref={editButton}
                type="button"
                onClick={onEdit}
                aria-label="Edit description"
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-hover text-secondary transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-selected hover:text-primary motion-reduce:transition-none [&_svg]:size-[18px]",
                  FOCUS,
                )}
              >
                <PencilIcon />
              </button>
            </>
          )}
        </div>

        <div
          ref={body}
          id={bodyId}
          className={cn(
            "pl-[52px] text-[15px] leading-[1.65] [overflow-wrap:anywhere] text-secondary @max-[520px]:pl-0",
            !expanded && "line-clamp-3",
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

        {(truncated || expanded) && (
          <button
            type="button"
            onClick={() => setExpanded((open) => !open)}
            aria-expanded={expanded}
            aria-controls={bodyId}
            className={cn(
              "-mt-1 ml-[52px] inline-flex h-8 w-fit items-center gap-1 rounded-[8px] text-[13.5px] font-semibold text-accent-hover @max-[520px]:ml-0",
              FOCUS,
            )}
          >
            {expanded ? "Show less" : "Show more"}
            <span aria-hidden="true" className="flex [&_svg]:size-4">
              {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
            </span>
          </button>
        )}

        {creator && !theirs && (
          <div className="pl-[52px] @max-[520px]:pl-0">
            <CopiedFrom
              label={creator.label}
              name={creator.name}
              picture={creator.picture}
            />
          </div>
        )}
      </section>
    </div>
  );
});

/** What the owner sees before writing one: a soft card with a button. */
export const AddDescriptionCard = forwardRef(function AddDescriptionCard(
  { onOpen }: { onOpen: () => void },
  trigger: Ref<HTMLButtonElement>,
) {
  return (
    <div className="@container">
      <section
        aria-label="Add a description"
        className="flex flex-wrap items-center gap-3.5 rounded-[20px] bg-(--soft) px-5 py-4 shadow-[inset_0_0_0_1.5px_var(--bord)] @max-[520px]:p-4"
      >
        <span className="flex w-10 shrink-0 justify-center">
          <CardTile />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] leading-snug font-bold text-primary">
            Add a description
          </h2>
          <p className="mt-0.5 text-[13px] leading-snug text-secondary">
            Tell people what this group is about. Shown to people you share it
            with.
          </p>
        </div>
        <button
          ref={trigger}
          type="button"
          onClick={onOpen}
          className={cn(
            "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-surface px-4 text-[14px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover motion-reduce:transition-none @max-[520px]:h-11 @max-[520px]:w-full @max-[520px]:basis-full [&_svg]:size-4",
            FOCUS,
          )}
        >
          <PlusIcon />
          Add description
        </button>
      </section>
    </div>
  );
});
