"use client";

import { useId, useState } from "react";
import {
  deleteAppRating,
  submitAppRating,
  type RatingAnswer,
} from "@/app/app/ratingActions";
import { CheckIcon, LockIcon, TrashIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { cn } from "@/lib/cn";
import { RatingHeader } from "./RatingHeader";
import { RatingStars } from "./RatingStars";

const MAX = 1000;

const WHY: Record<Exclude<RatingAnswer, { ok: true }>["reason"], string> = {
  failed: "Couldn't save that. Try again.",
  invalid: "That rating isn't right. Pick 1 to 5 stars.",
  words: "Please keep the message polite and try again.",
  limit: "Too many tries. Wait a minute and try again.",
  demo: "Sign up to leave a rating; a demo goes away by itself.",
};

const BUTTON =
  "inline-flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-[15px] font-semibold whitespace-nowrap outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:cursor-default sm:h-10 sm:w-auto sm:text-[14px] [&_svg]:size-4";

/** The ring beside the count: full at the limit, amber near it. */
function Ring({ used }: { used: number }) {
  const colour =
    used >= MAX
      ? "var(--danger)"
      : used >= 900
        ? "var(--warn-text)"
        : "var(--accent)";
  return (
    <span
      aria-hidden="true"
      className="size-4 shrink-0 rounded-full"
      style={{
        background: `conic-gradient(${colour} ${(used / MAX) * 360}deg, var(--accent-line) 0)`,
        WebkitMask:
          "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px))",
        mask: "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px))",
      }}
    />
  );
}

/**
 * Stars and an optional message. A new rating can be sent once a star is
 * chosen; an old one can be updated once something changes, or removed.
 */
export function RatingForm({
  initial,
  demo,
  focusStars,
  onSaved,
  onRemoved,
  onCancel,
}: {
  initial: { stars: number; message: string } | null;
  demo: boolean;
  /** Put focus on the stars as the form opens, such as after Edit rating. */
  focusStars: boolean;
  onSaved: (rating: { stars: number; message: string }) => void;
  onRemoved: () => void;
  /** Esc on an old rating: back to the summary. */
  onCancel: () => void;
}) {
  const { show } = useToast();
  const fieldId = useId();
  const [stars, setStars] = useState(initial?.stars);
  const [message, setMessage] = useState(initial?.message ?? "");
  const [busy, setBusy] = useState<"send" | "remove" | null>(null);
  const changed =
    stars !== initial?.stars || message.trim() !== (initial?.message ?? "");

  const fail = (answer: Exclude<RatingAnswer, { ok: true }>) =>
    show({ variant: "error", title: WHY[answer.reason] });

  const send = async () => {
    if (!stars || busy) return;
    setBusy("send");
    const answer = await submitAppRating(stars, message.trim());
    setBusy(null);
    if (!answer.ok) return fail(answer);
    onSaved({ stars, message: message.trim() });
  };

  const remove = async () => {
    if (busy) return;
    setBusy("remove");
    const answer = await deleteAppRating();
    setBusy(null);
    if (!answer.ok) return fail(answer);
    show({ variant: "success", title: "Rating removed" });
    onRemoved();
  };

  return (
    <section
      aria-label="Rate Continuum"
      aria-busy={busy !== null}
      onKeyDown={(event) => {
        if (event.key === "Escape" && initial) onCancel();
      }}
      className="rounded-[20px] border border-border bg-surface px-4 pt-[18px] pb-4 sm:px-6 sm:pt-[22px] sm:pb-5"
    >
      <fieldset
        disabled={busy !== null}
        className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0"
      >
        <RatingHeader
          subtitle="How is Continuum working for you?"
          aside={
            initial && (
              <span className="hidden h-[26px] items-center rounded-full bg-(--soft) px-3 text-[12px] font-semibold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] sm:inline-flex">
                Your rating: {initial.stars} of 5
              </span>
            )
          }
        />
        <RatingStars value={stars} onChange={setStars} autoFocus={focusStars} />
        <div className="relative">
          <label htmlFor={fieldId} className="sr-only">
            A message about Continuum (optional)
          </label>
          <textarea
            id={fieldId}
            value={message}
            maxLength={MAX}
            disabled={demo}
            placeholder="Anything you'd like us to know? (optional)"
            onChange={(event) => setMessage(event.target.value)}
            className="block h-[120px] w-full resize-y rounded-[14px] bg-hover px-3.5 pt-3.5 pb-[34px] text-[16px] leading-[1.5] text-primary shadow-[inset_0_0_0_1px_var(--border)] outline-none placeholder:text-muted focus:bg-surface focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)] disabled:opacity-60 sm:h-24 sm:min-h-24 sm:text-[15px]"
          />
          <p
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 bottom-2.5 flex items-center gap-1.5 text-[12px] font-semibold text-muted tabular-nums"
          >
            <Ring used={message.length} />
            {message.length} / {MAX}
          </p>
          {/* Said now and then, not at every key. */}
          <p className="sr-only" aria-live="polite">
            {Math.floor(message.length / 50) * 50} of {MAX}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="flex items-center gap-1.5 text-[12.5px] text-muted [&_svg]:size-3.5 [&_svg]:shrink-0">
            <LockIcon />
            {demo
              ? "Sign up to leave a rating; a demo goes away by itself."
              : "Only the people who make Continuum read this."}
          </p>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
            {initial && (
              <button
                type="button"
                onClick={() => void remove()}
                className={cn(
                  BUTTON,
                  "bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] text-danger hover:bg-[color-mix(in_srgb,var(--danger)_16%,transparent)]",
                )}
              >
                {busy === "remove" ? <Spinner /> : <TrashIcon />}
                Remove rating
              </button>
            )}
            <button
              type="button"
              disabled={demo || !stars || (initial !== null && !changed)}
              onClick={() => void send()}
              className={cn(
                BUTTON,
                "bg-accent text-on-accent shadow-[0_6px_16px_-4px_var(--glow)] hover:bg-accent-hover disabled:bg-selected disabled:text-muted disabled:shadow-none",
              )}
            >
              {busy === "send" ? <Spinner /> : <CheckIcon />}
              {busy === "send"
                ? initial
                  ? "Updating…"
                  : "Sending…"
                : initial
                  ? "Update rating"
                  : "Send rating"}
            </button>
          </div>
        </div>
      </fieldset>
    </section>
  );
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
    />
  );
}
