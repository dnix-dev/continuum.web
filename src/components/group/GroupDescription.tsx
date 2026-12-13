"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  DescriptionCard,
  VisibilityPill,
} from "@/components/group/DescriptionCard";
import { Button } from "@/components/ui/Button";
import { CheckIcon, CloseIcon, PencilIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";

const MAX = 500;
/** About eight lines of text, then the box scrolls. */
const MAX_GROW = 200;

const FOCUS = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
const CARD = "rounded-[20px] bg-surface px-4 py-4 sm:px-5 sm:py-[18px]";

/**
 * What the creator says about a group, shown to people it is shared with.
 * Yours to write; a copy that still follows its creator shows theirs instead.
 */
export function GroupDescription({ id }: { id: string }) {
  const { descriptions, describeGroup, updatable } = useLibrary();
  const noun = "group";
  const text = descriptions[id] ?? "";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const backToTrigger = useRef(false);
  const fieldId = useId();
  const pillId = useId();
  const countId = useId();

  // The box grows with its text, then scrolls.
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_GROW)}px`;
  }, [draft, editing]);

  // Closing the editor puts focus back where it was opened from.
  useEffect(() => {
    if (!editing && backToTrigger.current) {
      backToTrigger.current = false;
      trigger.current?.focus();
    }
  }, [editing]);

  // Following the creator: their words, not to be changed here.
  if (updatable.has(id)) {
    return text ? <DescriptionCard text={text} /> : null;
  }

  const open = () => {
    setDraft(text);
    setEditing(true);
  };
  const close = () => {
    backToTrigger.current = true;
    setEditing(false);
  };
  const changed = draft.trim() !== text;
  const save = () => {
    if (!changed) return;
    describeGroup(id, draft.trim());
    close();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      save();
    }
  };

  if (editing) {
    const atLimit = draft.length >= MAX;
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className={cn(
          CARD,
          "border border-(--bord) shadow-[0_0_0_4px_var(--ring)]",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <label
            htmlFor={fieldId}
            className="text-[14px] font-bold text-primary"
          >
            Description
          </label>
          <VisibilityPill id={pillId} />
        </div>
        <div className="relative mt-3">
          <textarea
            ref={field}
            id={fieldId}
            autoFocus
            value={draft}
            maxLength={MAX}
            rows={3}
            placeholder={`What is this ${noun} about?`}
            aria-describedby={`${pillId} ${countId}`}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            // The caret goes to the end of the text.
            onFocus={(event) => {
              const { value } = event.currentTarget;
              event.currentTarget.setSelectionRange(value.length, value.length);
            }}
            className="block min-h-[92px] w-full resize-none rounded-[14px] bg-hover py-3 pr-11 pl-3.5 text-[16px] leading-[1.6] text-primary shadow-[inset_0_0_0_1.5px_var(--bord)] outline-none placeholder:text-muted sm:text-[14.5px]"
          />
          {draft && (
            <button
              type="button"
              aria-label="Clear description"
              onClick={() => {
                setDraft("");
                field.current?.focus();
              }}
              className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full text-muted outline-none hover:bg-selected hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4"
            >
              <CloseIcon />
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p
            id={countId}
            aria-live={atLimit ? "polite" : undefined}
            className={cn(
              "text-right text-[12.5px] font-medium text-muted sm:text-left",
              atLimit && "text-danger",
            )}
          >
            {draft.length} / {MAX}
          </p>
          {/* Save is under Cancel in the markup, and above it on a phone. */}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="soft"
              onClick={close}
              className="h-12 w-full rounded-[12px] bg-hover text-[14px] font-semibold sm:h-10 sm:min-h-0 sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!changed}
              className="h-12 w-full gap-2 rounded-[12px] text-[14px] font-semibold shadow-[0_6px_16px_color-mix(in_srgb,var(--accent)_28%,transparent)] disabled:shadow-none sm:h-10 sm:min-h-0 sm:w-auto [&_svg]:size-[18px]"
            >
              <CheckIcon />
              Save
            </Button>
          </div>
        </div>
      </form>
    );
  }

  if (!text) {
    return (
      <button
        ref={trigger}
        type="button"
        onClick={open}
        className={cn(
          "flex w-full items-center gap-3.5 rounded-[18px] border-[1.5px] border-dashed border-(--bord) bg-surface/50 px-3.5 py-3 text-left transition-colors duration-(--dur-fast) ease-(--ease) hover:border-solid hover:bg-surface motion-reduce:transition-none sm:px-4 sm:py-3.5",
          FOCUS,
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-5"
        >
          <PencilIcon />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] leading-snug font-semibold text-accent-hover">
            Add a description
          </span>
          <span className="mt-0.5 block text-[13px] leading-snug text-muted">
            Tell people what this {noun} is about. Shown to people you share it
            with.
          </span>
        </span>
        <span
          aria-hidden="true"
          className="flex h-10 shrink-0 items-center rounded-[12px] bg-(--soft2) px-4 text-[14px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)]"
        >
          Add
        </span>
      </button>
    );
  }

  return (
    <DescriptionCard
      ref={trigger}
      text={text}
      onEdit={open}
      showVisibilityPill
    />
  );
}
