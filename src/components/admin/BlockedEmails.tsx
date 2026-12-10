"use client";

import { useState, useTransition, type FormEvent } from "react";
import { addBlockedEmail, removeBlockedEmail } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const PROBLEMS = {
  invalid: "That isn’t an email address.",
  account: "This address has an account. Ban it under Users instead.",
  failed: "That didn’t work. Reload and try again.",
};

/** Addresses that can't sign up. */
export function BlockedEmails({ emails }: { emails: string[] }) {
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState<string>();
  const [busy, startTransition] = useTransition();

  const add = (event: FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await addBlockedEmail(email).catch(
        () => "failed" as const,
      );
      setProblem(result === "added" ? undefined : PROBLEMS[result]);
      if (result === "added") setEmail("");
    });
  };

  return (
    <>
      <form onSubmit={add} className="mt-3 flex max-w-md gap-2">
        <Input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="Email to block"
          placeholder="Email to block"
        />
        <Button type="submit" disabled={busy} className="min-h-10">
          Block
        </Button>
      </form>
      {problem && (
        <p role="alert" className="mt-2 text-[13px] text-danger">
          {problem}
        </p>
      )}
      {emails.length ? (
        <ul className="mt-4 grid gap-2 sm:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
          {emails.map((blocked) => (
            <li
              key={blocked}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface py-2 pr-2 pl-4"
            >
              <span className="min-w-0 break-all text-primary">{blocked}</span>
              <Button
                variant="soft"
                disabled={busy}
                aria-label={`Unblock ${blocked}`}
                onClick={() =>
                  startTransition(async () => {
                    const ok = await removeBlockedEmail(blocked).catch(
                      () => false,
                    );
                    setProblem(ok ? undefined : PROBLEMS.failed);
                  })
                }
              >
                Unblock
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-center text-secondary">
          No emails are blocked.
        </p>
      )}
    </>
  );
}
