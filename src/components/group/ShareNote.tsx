"use client";

import { useEffect, useState, type ReactNode } from "react";
import { InfoIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Which ⓘ note is open: one at a time. Escape closes it before the panel. */
export function useNotes() {
  const [open, setOpen] = useState<string>();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Ahead of the popover or sheet, which would close on the same press.
      event.stopPropagation();
      setOpen(undefined);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);
  return {
    open,
    toggle: (id: string) => setOpen((now) => (now === id ? undefined : id)),
    close: () => setOpen(undefined),
  };
}

export type Notes = ReturnType<typeof useNotes>;

/** The ⓘ beside a title, which shows or hides its note. */
export function InfoButton({
  id,
  title,
  notes,
}: {
  id: string;
  title: string;
  notes: Notes;
}) {
  const open = notes.open === id;
  return (
    <button
      type="button"
      aria-label={`More about ${title}`}
      aria-expanded={open}
      aria-controls={`share-note-${id}`}
      onClick={() => notes.toggle(id)}
      className={cn(
        "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none hover:text-accent focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-3.5",
        open ? "text-accent" : "text-muted",
      )}
    >
      <InfoIcon />
    </button>
  );
}

export function Note({
  id,
  notes,
  className,
  children,
}: {
  id: string;
  notes: Notes;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={`share-note-${id}`}
      hidden={notes.open !== id}
      className={cn(
        "rounded-[10px] bg-raised px-2.5 py-2 text-[12.5px] leading-[1.45] text-secondary shadow-[inset_0_0_0_1px_var(--border)]",
        className,
      )}
    >
      {children}
    </p>
  );
}
