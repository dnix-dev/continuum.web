"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useTheme } from "@/context/ThemeProvider";
import { ACCENTS } from "@/lib/theme";

/** A dot in the current accent that opens a row of the accent colours. */
export function AccentMenu() {
  const { accent, setAccent } = useTheme();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.target instanceof Node && !box.current?.contains(e.target))
        setOpen(false);
    };
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <IconButton
        label="Accent colour"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className="max-sm:size-10"
      >
        <span className="size-5 rounded-full bg-accent" />
      </IconButton>
      {open && (
        <div
          role="group"
          aria-label="Accent colour"
          // Seven in a line don't fit beside the dot on a phone, so there they
          // wrap into two rows.
          className="absolute top-full right-0 z-20 mt-2 flex gap-1 rounded-lg border border-border bg-surface p-2 shadow-card max-sm:grid max-sm:w-max max-sm:grid-cols-4"
        >
          {ACCENTS.map((value) => (
            <button
              key={value}
              type="button"
              data-accent={value}
              aria-label={value}
              aria-pressed={accent === value}
              title={value}
              onClick={() => {
                setAccent(value);
                setOpen(false);
              }}
              className="flex size-11 items-center justify-center rounded-md hover:bg-hover"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-accent text-on-accent [&>svg]:size-4 [&>svg]:opacity-0 [[aria-pressed=true]>&>svg]:opacity-100">
                <CheckIcon />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
