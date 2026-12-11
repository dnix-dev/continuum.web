import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { focusFirstError } from "@/components/auth/focusFirstError";
import { PasswordInput } from "@/components/auth/PasswordInput";
import {
  hasErrors,
  validatePassword,
  type Errors,
} from "@/components/auth/validation";
import { Button } from "@/components/ui/Button";
import { changePassword } from "@/lib/authActions";
import { MIN_PASSWORD } from "@/components/auth/validation";

/** Replaces the account buttons while the password is changed. */
export function PasswordForm({
  email,
  onClose,
  onChanged,
}: {
  /** The account's email, so a password manager knows which login this is. */
  email: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {
      current: current ? undefined : "Enter your current password.",
      password:
        validatePassword(password) ??
        (password === current ? "Choose a different password." : undefined),
      confirm: confirm === password ? undefined : "Passwords don't match.",
    };
    setFailure("");
    // Rendered first, so the focused field already points at its message.
    flushSync(() => setErrors(next));
    if (hasErrors(next)) return focusFirstError(event.currentTarget, next);
    setBusy(true);
    try {
      await changePassword(current, password);
      onChanged();
    } catch (reason) {
      setFailure((reason as Error).message);
      setBusy(false);
    }
  };

  return (
    // method="post" keeps passwords out of the URL if JS hasn't loaded.
    <form
      method="post"
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label="Change password"
      className="flex flex-col gap-4 rounded-md bg-hover p-4"
    >
      {/* Read by password managers, so they save the new password to this login. */}
      <input
        type="email"
        name="email"
        autoComplete="username"
        value={email}
        readOnly
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />
      <div>
        <h3 className="text-[0.9375rem] font-bold">Change password</h3>
        <p className="mt-0.5 text-caption text-secondary">
          Your other devices will be signed out.
        </p>
      </div>
      {failure && (
        <p
          role="alert"
          className="rounded-[10px] bg-danger/10 px-3 py-2 text-caption text-danger"
        >
          {failure}
        </p>
      )}
      <PasswordInput
        label="Current password"
        name="current"
        autoComplete="current-password"
        autoFocus
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
        error={errors.current}
      />
      {/* Side by side from 640px, so the two new entries are checked together. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordInput
          label="New password"
          name="password"
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD} characters.`}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
        <PasswordInput
          label="Re-enter new password"
          name="confirm"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={errors.confirm}
        />
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={onClose}
          className="max-sm:min-h-[46px] max-sm:w-full"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={busy}
          className="max-sm:min-h-[46px] max-sm:w-full"
        >
          {busy ? "Saving…" : "Save password"}
        </Button>
      </div>
    </form>
  );
}
