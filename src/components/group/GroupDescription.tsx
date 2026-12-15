"use client";

import { useToast } from "@/components/ui/toast/ToastProvider";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  CARD_SHELL,
  CardTile,
  DescriptionCard,
  VisibilityPill,
} from "@/components/group/DescriptionCard";
import { CopiedFrom } from "@/components/group/CopiedFrom";
import { Button } from "@/components/ui/Button";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";

const MAX = 500;
/** About eight lines of text, then the box scrolls. */
const MAX_GROW = 200;

const FOCUS = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/**
 * What the creator says about a group, shown to people it is shared with.
 * Yours to write; a copy that still follows its creator shows theirs instead.
 */
export function GroupDescription({ id }: { id: string }) {
  const { descriptions, describeGroup, updatable, follows } = useLibrary();
  const { show } = useToast();
  const from = follows[id];
  const creator = from && {
    label: updatable.has(id) ? "Created by" : "Copied from",
    name: from.creator,
    picture: from.picture,
  };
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
    // With no words from them, their name is shown with the group's facts.
    return text.trim() ? (
      <DescriptionCard text={text} creator={creator} copied creatorBelow />
    ) : null;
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
    show({
      variant: "success",
      title: draft.trim() ? "Description saved" : "Description removed",
    });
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
          CARD_SHELL,
          "border-(--bord) shadow-[0_0_0_4px_var(--ring)]",
        )}
      >
        <div className="flex items-center gap-2.5">
          <CardTile />
          <label
            htmlFor={fieldId}
            className="min-w-0 flex-1 text-[15px] font-bold text-primary max-[819.98px]:text-[13px] max-sm:text-[12.5px]"
          >
            About this group
          </label>
        </div>
        <div className="relative mt-2.5 pl-[42px] max-sm:pl-0">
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
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2 pl-[42px] max-sm:pl-0">
          <VisibilityPill id={pillId} />
          <p
            id={countId}
            aria-live={atLimit ? "polite" : undefined}
            className={cn(
              "ml-auto text-[12.5px] font-medium text-muted",
              atLimit && "text-danger",
            )}
          >
            {draft.length} / {MAX}
          </p>
          {/* Save is under Cancel in the markup, and above it on a phone. */}
          <div className="mt-1 flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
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
      <>
        <button
          ref={trigger}
          type="button"
          onClick={open}
          className={cn(
            CARD_SHELL,
            "flex w-full items-center gap-2.5 border-dashed border-(--bord) bg-surface/50 text-left transition-colors duration-(--dur-fast) ease-(--ease) hover:border-solid hover:bg-surface motion-reduce:transition-none max-sm:py-3",
            FOCUS,
          )}
        >
          <CardTile />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-snug font-bold text-primary max-sm:text-[14.5px]">
              Add a description
            </span>
            <span className="mt-0.5 block text-[13px] leading-snug text-muted">
              Tell people what this {noun} is about. Shown to people you share
              it with.
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex h-9 shrink-0 items-center rounded-[12px] bg-(--soft) px-4 text-[13px] font-semibold text-accent shadow-[inset_0_0_0_1px_var(--bord)]"
          >
            Add
          </span>
        </button>
        {creator && (
          <div className="mt-2 px-1">
            <CopiedFrom
              label={creator.label}
              name={creator.name}
              picture={creator.picture}
            />
          </div>
        )}
      </>
    );
  }

  return (
    <DescriptionCard
      ref={trigger}
      text={text}
      onEdit={open}
      showVisibilityPill
      creator={creator}
      copied={!!from}
    />
  );
}
