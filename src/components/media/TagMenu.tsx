"use client";

import { useToast } from "@/components/ui/toast/ToastProvider";
import { useRef, useState, type FormEvent } from "react";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { PencilIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { TAGS } from "@/lib/group";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

const PILL =
  "inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold whitespace-nowrap max-[720px]:h-[18px] max-[720px]:px-1.5 max-[720px]:text-[10px] outline-none transition-colors duration-(--dur-fast) ease-(--ease) focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/**
 * A title's tag, beside its status. With no tag it reads "Set tag"; with one,
 * the tag shows and a pencil appears on hover (always, on a touch screen). Either
 * opens the list of presets. "Your own…" types the tag in place, where it shows.
 * Enter or leaving the field saves; Escape cancels.
 */
export function TagMenu({ item }: { item: MediaItem }) {
  const { setTag } = useLibrary();
  const { show } = useToast();
  const current = item.tag;
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState("");
  // Choosing "Your own…" moves focus to the field, so the menu must not pull it back.
  const opening = useRef(false);
  // Escape sets this, so the blur that follows doesn't save.
  const cancelled = useRef(false);

  const finish = () => {
    const next = draft.trim();
    if (next !== (current ?? "")) {
      setTag(item.id, next || undefined);
      show({
        variant: "success",
        title: next ? "Tag saved" : "Tag removed",
      });
    }
    setWriting(false);
  };

  if (writing) {
    return (
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          finish();
        }}
      >
        <input
          autoFocus
          aria-label="Your own tag"
          maxLength={40}
          value={draft}
          placeholder="Tag"
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (!cancelled.current) finish();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              cancelled.current = true;
              setWriting(false);
            }
          }}
          className="h-7 w-36 rounded-full bg-surface px-3 text-[13px] font-semibold text-primary shadow-[inset_0_0_0_1.5px_var(--accent)] outline-none placeholder:text-muted focus-visible:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] max-lg:text-base"
        />
      </form>
    );
  }

  const actions: MenuAction[] = [
    ...(current
      ? [{ label: "No tag", onSelect: () => setTag(item.id, undefined) }]
      : []),
    ...TAGS.map((tag) => ({
      label: tag,
      onSelect: () => setTag(item.id, tag),
    })),
    {
      label: "Your own…",
      onSelect: () => {
        opening.current = true;
        cancelled.current = false;
        setDraft(current && !TAGS.includes(current) ? current : "");
        setWriting(true);
      },
    },
  ];

  return (
    <ActionMenu
      label={current ? `Tag: ${current}. Change tag` : "Set tag"}
      actions={actions}
      keepFocus={() => {
        const keep = opening.current;
        opening.current = false;
        return keep;
      }}
      className={cn(
        PILL,
        current
          ? "group/tag bg-accent-soft text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] hover:bg-[color-mix(in_srgb,var(--accent)_14%,transparent)]"
          : "bg-hover text-secondary hover:bg-selected hover:text-primary",
      )}
      trigger={
        current ? (
          <>
            {current}
            {/* No room is kept for it: the pencil and its gap take space only while shown. */}
            <span className="inline-flex max-w-0 items-center overflow-hidden opacity-0 transition-[max-width,margin,opacity] duration-(--dur-fast) ease-(--ease) group-aria-expanded/tag:ml-1.5 group-aria-expanded/tag:max-w-4 group-aria-expanded/tag:opacity-100 motion-reduce:transition-none [&_svg]:size-3 [@media(hover:hover)]:group-hover/tag:ml-1.5 [@media(hover:hover)]:group-hover/tag:max-w-4 [@media(hover:hover)]:group-hover/tag:opacity-100 [@media(hover:none)]:ml-1.5 [@media(hover:none)]:max-w-4 [@media(hover:none)]:opacity-100">
              <PencilIcon />
            </span>
          </>
        ) : (
          "Set tag"
        )
      }
    />
  );
}
