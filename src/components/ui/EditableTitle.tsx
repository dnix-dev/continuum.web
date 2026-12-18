"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { PencilIcon } from "./icons";
import { RenameDialog, type RenameSubject } from "./RenameDialog";

/**
 * A heading with a pencil to rename it, in a dialog. The pencil appears on
 * hover (and stays visible on a touch screen, which has no hover).
 */
export function EditableTitle({
  name,
  subject,
  label,
  onSave,
  className,
  pencilClassName,
  pencilOnDoubleTap = false,
  markWrapped = false,
}: {
  name: string;
  /** What is being renamed, for the dialog's words and cover. */
  subject: RenameSubject;
  /** What the pencil does, for screen readers. */
  label: string;
  /** Saves the new name. Returns a message when the name can't be used. */
  onSave: (next: string) => string | undefined;
  /** The heading's own classes. */
  className?: string;
  /** The pencil button's own classes. */
  pencilClassName?: string;
  /**
   * Below 720px the pencil stays out of sight until the heading is tapped; its
   * room is kept, so the heading does not move when it comes.
   */
  pencilOnDoubleTap?: boolean;
  /** Sets `data-wrapped` on a heading that needs a second line, to style it. */
  markWrapped?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [pencilShown, setPencilShown] = useState(false);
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
  }, [markWrapped, name]);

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
        {name}
      </h1>
      <button
        type="button"
        aria-label={label}
        onClick={() => setEditing(true)}
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] text-muted opacity-0 transition-[opacity,background-color] duration-(--dur-fast) ease-(--ease) outline-none hover:bg-hover hover:text-primary focus-visible:opacity-100 focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4 [@media(hover:hover)]:group-hover/title:opacity-100 [@media(hover:none)]:opacity-100",
          // Its room is kept even while it is hidden: if the title took that room
          // back and gave it up on hover, a name near the end of a line would
          // wrap, and the pencil would jump from under the pointer.
          pencilOnDoubleTap && !pencilShown && "max-[720px]:invisible",
          pencilClassName,
        )}
      >
        <PencilIcon />
      </button>
      {editing && (
        <RenameDialog
          subject={subject}
          currentName={name}
          onSubmit={onSave}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
