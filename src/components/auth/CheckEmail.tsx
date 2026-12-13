"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { resendConfirmation } from "@/lib/authActions";

const WAIT_SECONDS = 60;

/** After signing up: a link is on its way, and nobody is signed in yet. */
export function CheckEmail({
  email,
  onBack,
}: {
  email: string;
  onBack: () => void;
}) {
  const [wait, setWait] = useState(WAIT_SECONDS);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((left) => left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const again = async () => {
    setNote("");
    try {
      await resendConfirmation(email);
      setWait(WAIT_SECONDS);
      setNote("Sent again.");
    } catch (reason) {
      setWait(WAIT_SECONDS);
      setNote((reason as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-4 text-center" role="status">
      <h2 className="text-[18px] font-bold">Check your email</h2>
      <p className="text-secondary">
        We sent a link to{" "}
        <strong className="break-all text-primary">{email}</strong>. Open it to
        finish signing up. It works for an hour.
      </p>
      <p className="text-caption text-muted">
        Nothing there? Look in spam, or check the address is right.
      </p>
      <Button variant="soft" disabled={wait > 0} onClick={() => void again()}>
        {wait > 0 ? `Send again in ${wait}s` : "Send the link again"}
      </Button>
      {note && <p className="text-caption text-secondary">{note}</p>}
      <button
        type="button"
        onClick={onBack}
        className="rounded-sm text-caption text-accent underline underline-offset-2"
      >
        Use a different email
      </button>
    </div>
  );
}
