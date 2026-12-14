"use client";

import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/Button";
import { signIn } from "@/lib/authActions";
import type { AuthFormProps } from "./types";
import { Field } from "@/components/ui/Field";
import { focusFirstError } from "./focusFirstError";
import { PasswordInput } from "./PasswordInput";
import { hasErrors, validateEmail, type Errors } from "./validation";

export function SignInForm({
  email,
  onEmailChange,
  busy,
  run,
  onForgot,
}: AuthFormProps) {
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {
      email: validateEmail(email.trim()),
      password: password ? undefined : "Enter your password.",
    };
    // Rendered first, so the focused field already points at its message.
    flushSync(() => setErrors(next));
    if (hasErrors(next)) focusFirstError(event.currentTarget, next);
    else run("form", () => signIn(email.trim(), password));
  };

  return (
    // method="post" keeps the password out of the URL if JS hasn't loaded.
    <form
      method="post"
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4"
    >
      <Field
        label="Email"
        type="email"
        name="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        error={errors.email}
      />
      <PasswordInput
        label="Password"
        name="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
      {onForgot && (
        <button
          type="button"
          onClick={onForgot}
          disabled={busy !== null}
          className="-mt-2 self-start rounded-sm text-caption text-accent underline underline-offset-2 outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
        >
          Forgot password?
        </button>
      )}
      <Button type="submit" disabled={busy !== null}>
        {busy === "form" ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
