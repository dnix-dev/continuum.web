"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SUPPORT_LINK } from "@/lib/support";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const LINK_STYLE =
  "rounded-sm underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** The footer's page links. The page you are on is greyed and not a link. */
export function FooterLinks() {
  const path = usePathname();
  return (
    <ul className="mt-3 flex flex-col gap-2.5">
      {LINKS.map(({ href, label }) => (
        <li key={href}>
          {path === href ? (
            <span
              aria-current="page"
              className="inline-flex min-h-6 cursor-default items-center text-[0.90625rem] text-muted"
            >
              {label}
            </span>
          ) : (
            <Link
              href={href}
              className={`inline-flex min-h-6 items-center text-[0.90625rem] text-primary ${LINK_STYLE}`}
            >
              {label}
            </Link>
          )}
        </li>
      ))}
      <li>
        <a
          href={SUPPORT_LINK}
          className={`inline-flex min-h-6 items-center text-[0.90625rem] text-primary ${LINK_STYLE}`}
        >
          Contact support
        </a>
      </li>
    </ul>
  );
}
