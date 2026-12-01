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

/** Replaces the account buttons while the password is changed. */
export function PasswordForm({
  onClose,
  onChanged,
}: {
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
      className="flex flex-col gap-3 rounded-md bg-hover p-3"
    >
      {failure && (
        <p role="alert" className="text-caption text-danger">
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
      <PasswordInput
        label="New password"
        name="password"
        autoComplete="new-password"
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
      <p className="text-caption text-secondary">
        Your other devices will be signed out.
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
