"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const RING = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** A tile on a phone; from 640px a plain row. */
const ROW =
  "flex h-11 items-center rounded-[14px] px-3.5 text-[14.5px] font-medium max-sm:bg-surface max-sm:shadow-[inset_0_0_0_1px_var(--border)] sm:h-9 sm:rounded-[10px] sm:px-2.5";

/**
 * The footer's page links. The page you are on is greyed and not a link. On a
 * phone they are four tiles, two by two.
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
    </ul>
  );
}
