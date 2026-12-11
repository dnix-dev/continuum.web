"use client";

import { useState } from "react";
import { reportShared } from "@/app/share/[token]/actions";
import { Button } from "@/components/ui/Button";
import { CheckIcon, ClockIcon, FlagIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";

const REASONS = [
  { value: "name", label: "Offensive name or words" },
  { value: "picture", label: "Inappropriate picture" },
  { value: "other", label: "Something else" },
] as const;

/** Tells us about a shared group that shouldn't be in front of people. */
export function ReportGroup({ token }: { token: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] =
    useState<(typeof REASONS)[number]["value"]>("name");
  const [state, setState] = useState<"ready" | "sending" | "sent" | "failed">(
    "ready",
  );

  const send = async () => {
    setState("sending");
    const ok = await reportShared(token, reason).catch(() => false);
    setState(ok ? "sent" : "failed");
    if (ok) setOpen(false);
  };

  const sending = state === "sending";
  const reported = state === "sent";

  return (
    <div className="flex shrink-0 flex-col min-[640px]:ml-auto min-[640px]:items-end">
      <button
        type="button"
        aria-label="Report this group"
        aria-busy={sending || undefined}
        aria-disabled={reported || undefined}
        disabled={sending}
        onClick={() => !reported && setOpen(true)}
        className={cn(
          "flex h-12 w-full items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold whitespace-nowrap transition-colors duration-(--dur-fast) ease-(--ease) outline-none motion-reduce:transition-none min-[640px]:h-10 min-[640px]:w-auto [&_svg]:size-[18px] [&_svg]:stroke-2",
          reported
            ? "cursor-default bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] focus-visible:shadow-[0_0_0_3px_var(--ring)]"
            : sending
              ? "cursor-default bg-hover text-muted shadow-[inset_0_0_0_1px_var(--border)]"
              : "cursor-pointer bg-surface text-secondary shadow-[inset_0_0_0_1px_var(--border)] hover:bg-[color-mix(in_srgb,var(--danger)_10%,var(--surface))] hover:text-danger hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--danger)_28%,transparent)] focus-visible:shadow-[inset_0_0_0_1px_var(--border),0_0_0_3px_var(--ring)] active:bg-[color-mix(in_srgb,var(--danger)_16%,var(--surface))] [&:not(:hover)>svg]:text-muted",
        )}
      >
        {reported ? (
          <CheckIcon />
        ) : sending ? (
          <>
            <span
              aria-hidden="true"
              className="size-[18px] animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:hidden"
            />
            {/* With less motion, a still picture of waiting. */}
            <span aria-hidden="true" className="hidden motion-reduce:block">
              <ClockIcon />
            </span>
          </>
        ) : (
          <FlagIcon />
        )}
        {reported ? "Reported" : sending ? "Sending…" : "Report this group"}
      </button>
      <p aria-live="polite" className="sr-only">
        {reported ? "Reported. Thanks, we’ll look at this group." : ""}
      </p>
      {open && (
        <Modal
          size="sm"
          title="Report this group"
          onClose={() => setOpen(false)}
          footer={
            <>
              <Button
                variant="soft"
                className={MODAL_BUTTON}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                className={MODAL_BUTTON}
                disabled={state === "sending"}
                onClick={send}
              >
                Send report
              </Button>
            </>
          }
        >
          <fieldset className="flex flex-col text-left">
            <legend className="sr-only">Reason</legend>
            {REASONS.map((option) => (
              <label
                key={option.value}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 text-primary"
              >
                <input
                  type="radio"
                  name="reason"
                  className="size-4 accent-(--accent)"
                  checked={reason === option.value}
                  onChange={() => setReason(option.value)}
                />
                {option.label}
              </label>
            ))}
          </fieldset>
          {state === "failed" && (
            <p role="alert" className="mt-1 text-danger">
              That couldn’t be sent. Try again.
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
