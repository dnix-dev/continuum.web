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
  validateUsername,
  type Errors,
} from "./validation";

export function SignUpForm({ email, onEmailChange, busy, run }: AuthFormProps) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {
      name: name.trim() ? undefined : "Enter your name.",
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: confirm === password ? undefined : "Passwords don't match.",
    };
    // Rendered first, so the focused field already points at its message.
    flushSync(() => setErrors(next));
    if (hasErrors(next)) focusFirstError(event.currentTarget, next);
    else {
      run("form", () =>
        signUpWithEmail(name.trim(), email, password, username || undefined),
      );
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
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={120}
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={errors.name}
      />
      <Field
        label="Username (optional)"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={30}
        value={username}
        onChange={(event) => setUsername(event.target.value.trim())}
        error={errors.username}
      />
      <Field
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        error={errors.email}
      />
      <PasswordInput
        label="Password"
        name="password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
      <PasswordInput
        label="Confirm password"
        name="confirm"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={errors.confirm}
      />
      <Button type="submit" disabled={busy !== null}>
        {busy === "form" ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
