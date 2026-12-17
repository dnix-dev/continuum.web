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
  // Settings, where the card is. Someone not signed in is sent to sign in first.
  { href: "/app#/settings", label: "Rate Continuum" },
];

const ROW =
  "flex h-11 items-center rounded-[10px] px-2.5 text-[14.5px] font-medium sm:h-[38px]";

/** The footer's page links. The page you are on is greyed and not a link. */
export function FooterLinks() {
  const path = usePathname();
  return (
    <ul className="-mx-2.5 mt-3 flex flex-col gap-0.5">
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
              className={cn(
                ROW,
                "text-primary outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)]",
              )}
            >
              {label}
            </Link>
          )}
        </li>
      ))}
      <li>
        {/* A plain link, so it opens the mail app and goes nowhere else. */}
        <a
          href={SUPPORT_LINK}
          className="inline-flex items-center gap-3 rounded-[10px] px-2.5 py-2 outline-none hover:bg-(--soft) hover:shadow-[inset_0_0_0_1px_var(--bord)] focus-visible:bg-(--soft) focus-visible:shadow-[inset_0_0_0_1px_var(--bord),0_0_0_3px_var(--ring)]"
        >
          <span
            aria-hidden="true"
            className="text-accent [&_svg]:size-[18px] [&>svg]:block"
          >
            <MailIcon />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-[14.5px] leading-5 font-semibold text-(--accent-strong)">
              Contact support
            </span>
            <span className="text-[12.5px] leading-4 font-medium break-all text-secondary">
              {SUPPORT_EMAIL}
            </span>
          </span>
        </a>
      </li>
    </ul>
  );
}
