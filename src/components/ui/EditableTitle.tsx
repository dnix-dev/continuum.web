"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { PencilIcon } from "./icons";
import { Marquee } from "./Marquee";

/**
 * A heading you rename where it stands. A pencil appears beside it on hover
 * (and stays visible on a touch screen, which has no hover). Enter or leaving
 * the field saves; Escape cancels.
 */
export function EditableTitle({
  name,
  label,
  onSave,
  className,
  pencilClassName,
  marquee = false,
  marqueeClassName,
  pencilOnDoubleTap = false,
  markWrapped = false,
}: {
  name: string;
  /** What the pencil does, for screen readers. */
  label: string;
  /** Saves the new name. Returns a message when the name can't be used. */
  onSave: (next: string) => string | undefined;
  /** The heading's own classes. */
  className?: string;
  /** The pencil button's own classes. */
  pencilClassName?: string;
  /** A name too long for its space slides instead of ending in "…". */
  marquee?: boolean;
  /** The sliding line's own classes, such as where it may wrap instead. */
  marqueeClassName?: string;
  /** Below 720px the pencil stays hidden until the heading is tapped. */
  pencilOnDoubleTap?: boolean;
  /** Sets `data-wrapped` on a heading that needs a second line, to style it. */
  markWrapped?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [pencilShown, setPencilShown] = useState(false);
  const [draft, setDraft] = useState(name);
  const [error, setError] = useState<string>();
  // Escape sets this, so the blur that follows doesn't save.
  const cancelled = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = heading.current;
    if (!markWrapped || !el) return;
    let width = -1;
    const twoLines = () =>
      el.scrollHeight > parseFloat(getComputedStyle(el).lineHeight) * 1.5;
    // Measured at full size each time: the smaller size might fit one line,
    // and asking it would send the two back and forth.
    const measure = () => {
      if (el.clientWidth === width) return;
      el.removeAttribute("data-wrapped");
      el.toggleAttribute("data-wrapped", twoLines());
      width = el.clientWidth;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [markWrapped, name, editing]);

  const start = () => {
    cancelled.current = false;
    setDraft(name);
    setError(undefined);
    setEditing(true);
  };

  const finish = () => {
    const next = draft.trim();
    if (next && next !== name) {
      const message = onSave(next);
      if (message) {
        setError(message);
        return;
      }
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          finish();
        }}
        className="flex min-w-0 flex-1 flex-col"
      >
        <input
          autoFocus
          aria-label={label}
          aria-invalid={Boolean(error)}
          maxLength={120}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setError(undefined);
          }}
          onBlur={() => {
            if (!cancelled.current) finish();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              cancelled.current = true;
              setError(undefined);
              setEditing(false);
            }
          }}
          className={cn(
            "line-clamp-none w-full min-w-0 rounded-[10px] bg-surface px-2 py-0.5 shadow-[inset_0_0_0_1.5px_var(--accent)] outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)]",
            className,
          )}
        />
        {error && (
          <p role="alert" className="mt-1 text-caption text-danger">
            {error}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="group/title flex min-w-0 flex-1 items-center gap-2">
      <h1
        ref={heading}
        title={name}
        onClick={
          pencilOnDoubleTap ? () => setPencilShown((on) => !on) : undefined
        }
        className={cn("min-w-0", className)}
      >
        {marquee ? (
          <Marquee className={marqueeClassName}>{name}</Marquee>
        ) : (
          name
        )}
      </h1>
      <button
        type="button"
        aria-label={label}
        onClick={start}
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] text-muted opacity-0 transition-[opacity,background-color] duration-(--dur-fast) ease-(--ease) outline-none hover:bg-hover hover:text-primary focus-visible:opacity-100 focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4 [@media(hover:hover)]:group-hover/title:opacity-100 [@media(hover:none)]:opacity-100",
          // Its room is kept even while it is hidden: if the title took that room
          // back and gave it up on hover, a name near the end of a line would
          // wrap, and the pencil would jump from under the pointer.
          pencilOnDoubleTap && !pencilShown && "max-[720px]:hidden",
          pencilClassName,
        )}
      >
        <PencilIcon />
      </button>
    </div>
  );
}
