"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/Button";
import { resetPassword } from "@/lib/authActions";
import { focusFirstError } from "./focusFirstError";
import { PasswordInput } from "./PasswordInput";
import { hasErrors, validatePassword, type Errors } from "./validation";

const LINK =
  "rounded-sm text-accent underline underline-offset-2 outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** The page the email's link opens: choose a new password, once. */
export function ResetPasswordForm({ token }: { token?: string }) {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <div className="flex flex-col gap-4 text-center" role="status">
        <h1 className="text-[18px] font-bold">This link doesn&apos;t work</h1>
        <p className="text-secondary">
          It has expired or was already used. Ask for a new one with
          &ldquo;Forgot password?&rdquo; on the sign-in form.
        </p>
        <Link href="/#sign-in" className={LINK}>
          Back to sign in
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4 text-center" role="status">
        <h1 className="text-[18px] font-bold">Password changed</h1>
        <p className="text-secondary">
          You&apos;ve been signed out everywhere. Sign in with your new
          password.
        </p>
        <Link href="/#sign-in" className={LINK}>
          Go to sign in
        </Link>
      </div>
    );
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {
      password: validatePassword(password),
      confirm: again === password ? undefined : "The passwords don’t match.",
    };
    // Rendered first, so the focused field already points at its message.
    flushSync(() => setErrors(next));
    if (hasErrors(next)) {
      focusFirstError(event.currentTarget, next);
      return;
    }
    setBusy(true);
    setFailure("");
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (reason) {
      setFailure((reason as Error).message);
    }
    setBusy(false);
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-[18px] font-bold">Choose a new password</h1>
        <p className="text-secondary">At least 8 characters.</p>
      </div>
      {failure && (
        <p
          role="alert"
          className="rounded-md border border-danger px-3 py-2 text-caption text-danger"
        >
          {failure}
        </p>
      )}
      <PasswordInput
        label="New password"
        name="password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
      <PasswordInput
        label="New password again"
        name="confirm"
        autoComplete="new-password"
        value={again}
        onChange={(event) => setAgain(event.target.value)}
        error={errors.confirm}
      />
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Change password"}
      </Button>
    </form>
  );
}
