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
        error={errors.email}
      />
      <PasswordInput
        className="max-[639.98px]:h-12"
        label="Password"
        name="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
        labelAside={
          onForgot && (
            <button
              type="button"
              onClick={onForgot}
              disabled={busy !== null}
              className="-mr-1 inline-flex h-6 items-center rounded-lg px-1 text-[13px] font-semibold text-accent outline-none hover:text-accent-hover hover:underline hover:underline-offset-[3px] focus-visible:bg-accent-soft focus-visible:shadow-[0_0_0_3px_var(--ring)] active:opacity-85 disabled:opacity-50 max-[639.98px]:-mr-1.5 max-[639.98px]:h-11 max-[639.98px]:px-1.5"
            >
              Forgot password?
            </button>
          )
        }
      />
      <Button
        type="submit"
        className="max-[639.98px]:h-12"
        disabled={busy !== null}
      >
        {busy === "form" ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
