"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  ClockIcon,
  CloseIcon,
  InfoIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { duration } from "@/lib/titleInfo";
import type { Entry } from "@/types/media";
import { Marquee } from "@/components/ui/Marquee";

const MAX_MINUTES = 1000;

// The same field as the Add episode form's.
const field =
  "rounded-[12px] bg-raised shadow-[inset_0_0_0_1px_var(--border)] transition-shadow duration-(--dur-fast) focus-within:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] motion-reduce:transition-none";

/** Replaces a film's row while its stopping time is being set. */
export function PositionEditor({
  entry,
  title,
  onSave,
  onClose,
}: {
  entry: Entry;
  title: string;
  /** `undefined` clears it. */
  onSave: (position?: number) => void;
  onClose: () => void;
}) {
  const formId = useId();
  const at = entry.position ?? 0;
  const [hours, setHours] = useState(at ? String(Math.floor(at / 60)) : "");
  const [minutes, setMinutes] = useState(at ? String(at % 60) : "");
  const [error, setError] = useState("");

  // What the typed time comes to, so it can be read before saving.
  const typed = Number(hours || 0) * 60 + Number(minutes || 0);
  const info =
    typed > 0 && /^\d*$/.test(hours + minutes)
      ? `Stops at ${duration(typed)}${entry.runtime ? ` of ${duration(entry.runtime)}` : ""}.`
      : "Enter where you stopped, such as 1 hour 20 minutes.";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const total = Number(hours) * 60 + Number(minutes);
    const limit = entry.runtime ?? MAX_MINUTES;
    if (!/^\d*$/.test(hours + minutes) || total > limit) {
      return setError(`Enter a time up to ${duration(limit)}.`);
    }
    onSave(total || undefined);
    onClose();
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      role="group"
      aria-labelledby={`${formId}-title`}
      className="my-1 mb-2 rounded-[16px] bg-accent-soft p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] min-[720px]:p-4"
    >
      <div className="mb-3.5 flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-raised text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] [&_svg]:size-4"
        >
          <ClockIcon />
        </span>
        <div className="min-w-0 flex-1">
          <h3
            id={`${formId}-title`}
            className="min-w-0 text-[15px] font-bold text-accent-hover"
          >
            <Marquee>Where you stopped</Marquee>
          </h3>
          <p className="min-w-0 text-[12.5px] text-secondary">
            <Marquee>
              {title}
              {entry.runtime ? ` · runs ${duration(entry.runtime)}` : ""}
            </Marquee>
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-11 shrink-0 items-center justify-center rounded-[10px] text-muted transition-colors duration-(--dur-fast) outline-none hover:bg-raised/70 focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-8 [&_svg]:size-4"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 min-[720px]:max-w-[340px]">
        <div>
          <label
            htmlFor={`${formId}-hours`}
            className="mb-1.5 block text-[12.5px] font-semibold text-secondary"
          >
            Hours
          </label>
          <div className={cn("flex h-11 items-center px-3.5", field)}>
            <input
              id={`${formId}-hours`}
              inputMode="numeric"
              autoFocus
              value={hours}
              aria-invalid={error ? true : undefined}
              onChange={(event) => {
                // Digits only; anything else is dropped as it is typed.
                setHours(event.target.value.replace(/\D/g, ""));
                setError("");
              }}
              className="min-w-0 flex-1 bg-transparent text-base font-semibold text-primary tabular-nums outline-none"
            />
          </div>
        </div>
        <div>
          <label
            htmlFor={`${formId}-minutes`}
            className="mb-1.5 block text-[12.5px] font-semibold text-secondary"
          >
            Minutes
          </label>
          <div className={cn("flex h-11 items-center px-3.5", field)}>
            <input
              id={`${formId}-minutes`}
              inputMode="numeric"
              value={minutes}
              aria-invalid={error ? true : undefined}
              onChange={(event) => {
                setMinutes(event.target.value.replace(/\D/g, ""));
                setError("");
              }}
              className="min-w-0 flex-1 bg-transparent text-base font-semibold text-primary tabular-nums outline-none"
            />
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-caption text-danger">
          {error}
        </p>
      )}

      <div className="mt-3.5 flex flex-col-reverse gap-3 min-[720px]:flex-row min-[720px]:items-center">
        <p
          aria-live="polite"
          className="flex min-w-0 flex-1 items-start gap-1.5 text-[12.5px] text-secondary max-[720px]:justify-center max-[720px]:text-center [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0"
        >
          <span aria-hidden="true" className="max-[720px]:hidden">
            <InfoIcon />
          </span>
          <span>{info}</span>
        </p>
        {entry.position && (
          <Button
            variant="secondary"
            onClick={() => {
              onSave(undefined);
              onClose();
            }}
            className="h-[46px] min-h-0 w-full rounded-[12px] bg-raised px-4 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--border)] hover:bg-hover min-[720px]:h-10 min-[720px]:w-auto"
          >
            Clear
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={onClose}
          className="h-[46px] min-h-0 w-full rounded-[12px] bg-raised px-4 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--border)] hover:bg-hover min-[720px]:h-10 min-[720px]:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="h-[46px] min-h-0 w-full rounded-[12px] px-[18px] text-sm font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-10 min-[720px]:w-auto [&_svg]:size-4"
        >
          <CheckIcon />
          Save
        </Button>
      </div>
    </form>
  );
}
