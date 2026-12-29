"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DonateButton, DONATE_URL } from "@/components/ui/DonateButton";
import {
  CheckIcon,
  CopyIcon,
  HeartIcon,
  LifebuoyIcon,
  MailIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { SUPPORT_EMAIL, SUPPORT_LINK } from "@/lib/support";
import { Marquee } from "@/components/ui/Marquee";

const FOCUS = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
const BUTTON = `inline-flex h-12 min-h-0 w-full shrink-0 items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold whitespace-nowrap sm:h-10 sm:w-auto [&_svg]:size-[18px] ${FOCUS}`;

/** A tile and a title, then words and buttons: under both on a phone. */
function HelpCard({
  id,
  icon,
  tileClassName,
  title,
  body,
  children,
}: {
  id: string;
  icon: ReactNode;
  tileClassName: string;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-4 rounded-[20px] border border-border bg-surface p-[18px] sm:p-5 lg:px-6 lg:py-[22px]"
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-9 items-center justify-center rounded-[11px] sm:row-span-3 sm:size-12 sm:rounded-[14px] [&_svg]:size-[18px] [&_svg]:stroke-2 sm:[&_svg]:size-6",
          tileClassName,
        )}
      >
        {icon}
      </span>
      <h2
        id={id}
        className="self-center text-[17px] font-bold max-lg:text-[15px] sm:self-start"
      >
        {title}
      </h2>
      <p className="col-span-2 mt-3 text-[14.5px] leading-[1.55] text-secondary sm:col-span-1 sm:col-start-2 sm:mt-1">
        {body}
      </p>
      <div className="col-span-2 mt-4 flex flex-wrap gap-2.5 sm:col-span-1 sm:col-start-2">
        {children}
      </div>
    </section>
  );
}

/** The address, with a button that copies it. */
function EmailChip() {
  const [copied, setCopied] = useState<boolean>();
  const address = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (copied === undefined) return;
    const timer = window.setTimeout(() => setCopied(undefined), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
    } catch {
      // No clipboard, or not allowed: select it, ready to copy by hand.
      if (address.current) {
        window.getSelection()?.selectAllChildren(address.current);
      }
      setCopied(false);
    }
  };

  return (
    <span className="flex h-12 w-full min-w-0 items-center justify-between gap-2.5 rounded-[12px] bg-hover pr-1.5 pl-3.5 text-[13.5px] font-medium text-secondary sm:h-10 sm:w-auto">
      <span ref={address} className="min-w-0">
        <Marquee>{SUPPORT_EMAIL}</Marquee>
      </span>
      <button
        type="button"
        aria-label="Copy support email"
        onClick={() => void copy()}
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-raised shadow-sm sm:size-7 [&_svg]:size-[15px]",
          copied ? "text-accent" : "text-secondary hover:text-primary",
          FOCUS,
        )}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied === true && "Email copied"}
        {copied === false && "Couldn’t copy. The address is selected."}
      </span>
    </span>
  );
}

/** The foot of Settings: a way to help, and a way to get help. */
export function HelpCards() {
  return (
    <div
      className={cn(
        "mt-2 grid grid-cols-1 gap-4 max-lg:mt-4",
        // Without a donation page, help has the whole width.
        DONATE_URL && "sm:grid-cols-2",
      )}
    >
      {DONATE_URL && (
        <HelpCard
          id="enjoying"
          icon={<HeartIcon />}
          tileClassName="bg-(--heart-bg) text-(--heart) shadow-[inset_0_0_0_1px_var(--heart-line)]"
          title="Enjoying Continuum?"
          body="It’s free to use. If it keeps your place well, you can help keep it going."
        >
          <DonateButton className="w-full sm:w-auto" />
        </HelpCard>
      )}
      <HelpCard
        id="need-help"
        icon={<LifebuoyIcon />}
        tileClassName="bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)]"
        title="Need help?"
        body="Found a bug or have a question? Email support and we’ll get back to you."
      >
        <a
          href={SUPPORT_LINK}
          className={cn(
            BUTTON,
            "bg-accent text-on-accent shadow-(--shadow-cta-glow) hover:bg-accent-hover",
          )}
        >
          <MailIcon />
          Email support
        </a>
        <EmailChip />
        <Link
          href="/faq"
          className={cn(BUTTON, "bg-hover text-primary hover:text-accent")}
        >
          Read the FAQ
        </Link>
      </HelpCard>
    </div>
  );
}
