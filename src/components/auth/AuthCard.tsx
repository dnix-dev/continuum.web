"use client";

import { useCallback, useRef, useState } from "react";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { signInWithGoogle } from "@/lib/authActions";
import { DemoButton } from "./DemoButton";
import { CheckEmail } from "./CheckEmail";
import { ForgotPassword } from "./ForgotPassword";
import { GoogleButton } from "./GoogleButton";
import { RateNotice } from "./RateNotice";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";
import type { AuthFormProps, Busy } from "./types";
import type { AuthTab } from "./openAuth";
import { useOpenAuth } from "./useOpenAuth";
import { useReturnError } from "./useReturnError";

const TABS = [
  { value: "sign-in", label: "Sign in" },
  { value: "sign-up", label: "Sign up" },
] as const;

export function AuthCard({ google }: { google: boolean }) {
  const [tab, setTab] = useState<AuthTab>("sign-in");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  // The address a confirmation link was sent to.
  const [sent, setSent] = useState<string | null>(null);
  // "Forgot password?" is showing in place of the forms.
  const [forgot, setForgot] = useState(false);
  // `null` until the form reports something of its own.
  const [formError, setError] = useState<string | null>(null);
  const returnError = useReturnError();
  const error = formError ?? returnError;
  const card = useRef<HTMLElement>(null);
  const show = useCallback((next: AuthTab) => {
    setTab(next);
    setForgot(false);
    setError("");
  }, []);
  useOpenAuth(card, show);

  const run: AuthFormProps["run"] = async (source, action) => {
    setBusy(source);
    setError("");
    try {
      // Stays busy on success: the page is about to move on to /app.
      if ((await action()) === "confirm") {
        setSent(email);
        setBusy(null);
      }
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(null);
    }
  };

  const Form = tab === "sign-in" ? SignInForm : SignUpForm;

  return (
    <section
      ref={card}
      id="sign-in"
      // So "Skip the examples" moves the keyboard here too.
      tabIndex={-1}
      aria-label="Sign in or sign up"
      // The same shell as the demo cards below it: surface, hairline border, wide
      // soft shadow. The fields are quiet fills with no outline, like the
      // library card's search box.
      className="flex scroll-mt-24 flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-card outline-hidden sm:p-6"
    >
      {sent ? (
        <CheckEmail email={sent} onBack={() => setSent(null)} />
      ) : forgot ? (
        <ForgotPassword
          email={email}
          onEmailChange={setEmail}
          onBack={() => setForgot(false)}
        />
      ) : (
        <>
          <RateNotice />
          <SegmentedTabs
            aria-label="Choose a form"
            items={TABS.map((one) => ({ ...one, disabled: busy !== null }))}
            value={tab}
            onValueChange={(value) => {
              setTab(value);
              setError("");
            }}
          />
          {/* Google signs in, and makes the account the first time, so it is on both tabs. */}
          {google && (
            <>
              <GoogleButton
                loading={busy === "google"}
                disabled={busy !== null}
                onClick={() => run("google", signInWithGoogle)}
              />
              <div className="flex items-center gap-3 text-caption text-muted">
                <span className="h-px flex-1 bg-border" />
                or
                <span className="h-px flex-1 bg-border" />
              </div>
            </>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-md border border-danger px-3 py-2 text-caption text-danger"
            >
              {error}
            </p>
          )}
          <Form
            email={email}
            onEmailChange={setEmail}
            busy={busy}
            run={run}
            onForgot={
              tab === "sign-in"
                ? () => {
                    setError("");
                    setForgot(true);
                  }
                : undefined
            }
          />
        </>
      )}
      {/* A way to look around first, without an account. */}
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <DemoButton variant="soft" className="w-full" />
        <p className="text-center text-caption text-secondary">
          No sign-up. A sample library, removed after about 12 hours.
        </p>
      </div>
    </section>
  );
}
