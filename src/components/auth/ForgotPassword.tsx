"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { requestPasswordReset } from "@/lib/authActions";
import { useCoolOff } from "@/lib/useCoolOff";
import { validateEmail } from "./validation";

const WAIT_MS = 60_000;
/** When this page last asked, kept outside the component so leaving does not reset it. */
let lastAskedAt = 0;

/**
 * "Forgot password?": an address in, and always the same answer out, so it
 * can't be used to find out who has an account.
 */
export function ForgotPassword({
  email,
  onEmailChange,
  onBack,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onBack: () => void;
}) {
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const cool = useCoolOff();

  // One ask a minute from this page, even after leaving it and coming back.
  const ask = async (address: string) => {
    const wait = Math.ceil((WAIT_MS - (Date.now() - lastAskedAt)) / 1000);
    if (wait > 0) {
      setError(`Wait ${wait} seconds before asking again.`);
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await requestPasswordReset(address);
      lastAskedAt = Date.now();
      cool.start(WAIT_MS / 1000);
      setSentTo(address);
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim();
    const problem = validateEmail(address);
    setError(problem);
    if (!problem) void ask(address);
  };

  if (sentTo) {
    return (
      <div className="flex flex-col gap-4 text-center" role="status">
        <h2 className="text-[18px] font-bold">Check your email</h2>
        <p className="text-secondary">
          If <strong className="break-all text-primary">{sentTo}</strong> has an
          account, we sent a link to choose a new password. It works once, for
          an hour.
        </p>
        <p className="text-caption text-muted">
          Nothing there? Look in spam. An account made with Google has no
          password: use Continue with Google instead.
        </p>
        <Button
          variant="soft"
          disabled={cool.left > 0 || busy}
          onClick={() => void ask(sentTo)}
        >
          {cool.left > 0
            ? `Send again in ${cool.left}s`
            : "Send the link again"}
        </Button>
        {error && (
          <p role="alert" className="text-caption text-danger">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={onBack}
          className="rounded-sm text-caption text-accent underline underline-offset-2 outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
        >
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 text-center">
        <h2 className="text-[18px] font-bold">Forgot your password?</h2>
        <p className="text-secondary">
          Enter your email and we&apos;ll send a link to choose a new one.
        </p>
      </div>
      <Field
        className="max-[639.98px]:h-12"
        label="Email"
        type="email"
        name="email"
        autoComplete="username"
        placeholder="you@example.com"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        error={error}
      />
      <Button type="submit" className="max-[639.98px]:h-12" disabled={busy}>
        {busy ? "Sending…" : "Send the link"}
      </Button>
      <button
        type="button"
        onClick={onBack}
        className="rounded-sm text-caption text-accent underline underline-offset-2 outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      >
        Back to sign in
      </button>
    </form>
  );
}
