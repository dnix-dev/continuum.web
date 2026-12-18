"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MailIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { SUPPORT_EMAIL, SUPPORT_LINK } from "@/lib/support";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const RING = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** A tile on a phone; from 640px a plain row. */
const ROW =
  "flex h-11 items-center rounded-[14px] px-3.5 text-[14.5px] font-medium max-sm:bg-surface max-sm:shadow-[inset_0_0_0_1px_var(--border)] sm:h-9 sm:rounded-[10px] sm:px-2.5";

/**
 * The footer's page links and the way to write in. The page you are on is
 * greyed and not a link. On a phone they are four tiles, two by two.
 */
export function FooterLinks() {
  const path = usePathname();
  return (
    <ul className="mt-3 grid grid-cols-2 gap-2 sm:-mx-2.5 sm:flex sm:flex-col sm:gap-0">
      {LINKS.map(({ href, label }) => (
        <li key={href}>
          {path === href ? (
            <span
              aria-current="page"
              className={cn(ROW, "cursor-default text-muted")}
            >
              {label}
            </span>
          ) : (
            <Link
              href={href}
              className={cn(ROW, RING, "text-primary sm:hover:bg-hover")}
            >
              {label}
            </Link>
          )}
        </li>
      ))}
      <li className="sm:mt-2.5 sm:px-2.5">
        {/* A plain link, so it opens the mail app and goes nowhere else. */}
        <a
          href={SUPPORT_LINK}
          className={cn(ROW, RING, "text-primary sm:hidden")}
        >
          Contact support
        </a>
        <a
          href={SUPPORT_LINK}
          className="hidden w-max max-w-full items-center gap-3 rounded-[14px] bg-surface py-2 pr-3 pl-2 shadow-[inset_0_0_0_1px_var(--border)] outline-none hover:bg-(--soft) focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:flex"
        >
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-4"
          >
            <MailIcon />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-[13.5px] leading-[18px] font-bold text-(--accent-strong)">
              Contact support
            </span>
            <span className="text-[12.5px] leading-4 break-all text-secondary">
              {SUPPORT_EMAIL}
            </span>
          </span>
        </a>
      </li>
    </ul>
  );
}
