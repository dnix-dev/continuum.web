"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useAuth } from "@/context/AuthProvider";
import { fakeGoogleSignIn } from "@/lib/fakeAuth";
import { GoogleButton } from "./GoogleButton";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";
import type { AuthFormProps, Busy } from "./types";

const TABS = [
  { value: "sign-in", label: "Sign in" },
  { value: "sign-up", label: "Sign up" },
] as const;

export function AuthCard() {
  const { signIn } = useAuth();
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("sign-in");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState("");

  const run: AuthFormProps["run"] = async (source, action) => {
    setBusy(source);
    setError("");
    try {
      signIn(await action()); // The landing page then moves on to /app.
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(null);
    }
  };

  const Form = tab === "sign-in" ? SignInForm : SignUpForm;

  return (
    <section
      aria-label="Sign in or sign up"
      className="flex flex-col gap-4 rounded-lg bg-surface p-5 shadow-md sm:p-6"
    >
      <SegmentedControl
        name="auth-tab"
        options={TABS}
        value={tab}
        disabled={busy !== null}
        onChange={(value) => {
          setTab(value);
          setError("");
        }}
      />
      <GoogleButton
        loading={busy === "google"}
        disabled={busy !== null}
        onClick={() => run("google", fakeGoogleSignIn)}
      />
      <div className="flex items-center gap-3 text-caption text-muted">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-md border border-danger px-3 py-2 text-caption text-danger"
        >
          {error}
        </p>
      )}
      <Form email={email} onEmailChange={setEmail} busy={busy} run={run} />
    </section>
  );
}
