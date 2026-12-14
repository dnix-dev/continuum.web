"use client";

import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/Button";
import { signUpWithEmail } from "@/lib/authActions";
import type { AuthFormProps } from "./types";
import { Field } from "@/components/ui/Field";
import { focusFirstError } from "./focusFirstError";
import { PasswordInput } from "./PasswordInput";
import {
  hasErrors,
  validateEmail,
  validatePassword,
  type Errors,
} from "./validation";

const LINK = "rounded-sm text-accent underline underline-offset-2";

export function SignUpForm({ email, onEmailChange, busy, run }: AuthFormProps) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {
      name: name.trim() ? undefined : "Enter your name.",
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: !confirm
        ? "Enter your password again."
        : confirm === password
          ? undefined
          : "Passwords don't match.",
    };
    // Rendered first, so the focused field already points at its message.
    flushSync(() => setErrors(next));
    if (hasErrors(next)) focusFirstError(event.currentTarget, next);
    else {
      run("form", () => signUpWithEmail(name.trim(), email, password));
    }
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4"
    >
      <Field
        className="max-[639.98px]:h-12"
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={120}
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={errors.name}
      />
      <Field
        className="max-[639.98px]:h-12"
        label="Email"
        type="email"
        name="email"
        placeholder="you@example.com"
        autoComplete="email"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        error={errors.email}
      />
      <PasswordInput
        className="max-[639.98px]:h-12"
        label="Password"
        name="password"
        autoComplete="new-password"
        // Only once the password is refused; the error already gives the length.
        hint={
          errors.password
            ? "There is no password reset, so keep it somewhere safe."
            : undefined
        }
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
      <PasswordInput
        className="max-[639.98px]:h-12"
        label="Confirm password"
        name="confirm"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={errors.confirm}
      />
      <Button
        type="submit"
        className="max-[639.98px]:h-12"
        disabled={busy !== null}
      >
        {busy === "form" ? "Creating account…" : "Create account"}
      </Button>
      {/* In a new tab, so what's typed isn't lost. */}
      <p className="text-center text-caption text-pretty text-secondary">
        By creating an account you agree to the{" "}
        <a href="/terms" target="_blank" className={LINK}>
          Terms
        </a>{" "}
        and the{" "}
        <a href="/privacy" target="_blank" className={LINK}>
          Privacy notice
        </a>
        .
      </p>
    </form>
  );
}
