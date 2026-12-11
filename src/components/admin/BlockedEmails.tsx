"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { addBlockedEmail, removeBlockedEmail } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { MailIcon, MailXIcon, PlusIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { plural } from "./groupText";

const PROBLEMS = {
  invalid: "That isn’t an email address.",
  account: "This address has an account. Ban it under Users instead.",
  failed: "That didn’t work. Reload and try again.",
};

/** Addresses that can't sign up. */
export function BlockedEmails({
  emails,
  total,
  searching,
  search,
}: {
  emails: string[];
  /** Across every page. */
  total: number;
  searching: boolean;
  /** The search row, which sits between the form and the list. */
  search: ReactNode;
}) {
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
      <section className="mt-[18px] mb-5 flex items-start gap-3.5 rounded-[20px] border border-border bg-surface px-3.5 py-[18px] min-[640px]:px-5">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] min-[640px]:size-12 [&_svg]:size-6"
        >
          <MailXIcon />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-primary">Block an email</h2>
          <p className="text-[13.5px] text-secondary">
            Blocked emails can’t create an account or sign in.
          </p>
          <form
            onSubmit={add}
            className="mt-3 flex flex-col gap-2.5 min-[640px]:flex-row"
          >
            <div className="flex w-full min-[640px]:max-w-[420px]">
              <Input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-label="Email to block"
                placeholder="Email to block"
                icon={<MailIcon />}
                className="h-12 min-[640px]:h-10"
              />
            </div>
            <Button
              type="submit"
              disabled={busy}
              className="min-h-12 px-[18px] text-[14px] font-semibold shadow-(--shadow-cta-glow) min-[640px]:min-h-10 [&_svg]:size-[18px]"
            >
              <PlusIcon />
              Block
            </Button>
          </form>
          {problem && (
            <p role="alert" className="mt-2 text-[13px] text-danger">
              {problem}
            </p>
          )}
        </div>
      </section>
      {search}
      {emails.length ? (
        <>
          <p className="mt-[18px] text-[12.5px] font-semibold text-muted">
            {plural(total, "blocked email")}
          </p>
          <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 min-[640px]:grid-cols-[repeat(2,minmax(0,1fr))] min-[900px]:grid-cols-[repeat(3,minmax(0,1fr))]">
            {emails.map((blocked) => (
              <li
                key={blocked}
                className="flex items-center gap-3 rounded-[16px] border border-border bg-surface py-3 pr-3 pl-3.5"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-md bg-danger/10 text-danger [&_svg]:size-5"
                >
                  <MailXIcon />
                </span>
                <span
                  title={blocked}
                  className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-primary"
                >
                  {blocked}
                </span>
                <Button
                  variant="soft"
                  disabled={busy}
                  aria-label={`Unblock ${blocked}`}
                  className="min-h-12 px-3.5 text-[14px] font-semibold min-[640px]:min-h-10"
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
        </>
      ) : searching ? (
        <p className="mt-8 text-center text-secondary">Nothing matches.</p>
      ) : (
        <EmptyState
          className="mt-4"
          icon={<MailXIcon />}
          title="No blocked emails"
          description="Emails you block will show up here."
        />
      )}
    </>
  );
}
