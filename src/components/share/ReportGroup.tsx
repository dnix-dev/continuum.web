"use client";

import { useState } from "react";
import { reportShared } from "@/app/share/[token]/actions";
import { Button } from "@/components/ui/Button";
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

  return (
    <p className="mt-3 text-center text-[12.5px] text-muted">
      {state === "sent" ? (
        <span role="status">Thanks. We’ll look at this group.</span>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="cursor-pointer rounded-sm font-semibold underline underline-offset-2 outline-none hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)]"
        >
          Report this group
        </button>
      )}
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
    </p>
  );
}
