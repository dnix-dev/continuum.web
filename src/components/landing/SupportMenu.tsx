"use client";

import { Menu } from "@base-ui/react/menu";
import Link from "next/link";
import { useRef } from "react";
import { openAuth } from "@/components/auth/openAuth";
import { DONATE_URL } from "@/components/ui/DonateButton";
import { CoffeeIcon, HeartIcon, StarIcon } from "@/components/ui/icons";
import { useAuth } from "@/context/AuthProvider";
import { cn } from "@/lib/cn";
import { rememberRate } from "@/lib/rateIntent";

const ITEM =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-[11px] px-3.5 py-2 text-[14px] font-semibold text-primary outline-none data-highlighted:bg-hover [&_svg]:size-[18px] [&_svg]:shrink-0";
const HINT = "block text-[12.5px] font-normal text-muted";

/** One button for both ways to help: rate Continuum, or donate. */
export function SupportMenu({ className }: { className?: string }) {
  const { user } = useAuth();
  // Set when the sign-in form takes the keyboard, so the menu leaves it there.
  const toForm = useRef(false);
  // A path on this site is opened here, like any other page.
  const inside = DONATE_URL?.startsWith("/");

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        onClick={() => {
          toForm.current = false;
        }}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-2 bg-(--heart-bg) whitespace-nowrap text-(--heart-text) shadow-[inset_0_0_0_1px_var(--heart-line)] outline-none hover:brightness-95 focus-visible:shadow-[0_0_0_3px_var(--ring)]",
          className,
        )}
      >
        <span aria-hidden="true" className="flex text-(--heart)">
          <HeartIcon />
        </span>
        Support Continuum
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="top" align="end" sideOffset={8} className="z-50">
          <Menu.Popup
            finalFocus={() => !toForm.current}
            className="w-64 max-w-[calc(100vw-24px)] rounded-[16px] border border-border bg-raised p-1.5 shadow-lg transition-[opacity,translate] duration-(--dur-fast) outline-none data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <Menu.LinkItem
              closeOnClick
              render={<Link href={user ? "/app#/settings" : "/#sign-in"} />}
              onClick={(event) => {
                rememberRate();
                // On the landing page the form is already here.
                if (user || !document.getElementById("sign-in")) return;
                event.preventDefault();
                toForm.current = true;
                openAuth("sign-in");
              }}
              className={ITEM}
            >
              <span aria-hidden="true" className="flex text-accent">
                <StarIcon />
              </span>
              <span>
                Rate Continuum
                {!user && <span className={HINT}>Sign in first</span>}
              </span>
            </Menu.LinkItem>
            {DONATE_URL && (
              <Menu.LinkItem
                closeOnClick
                render={
                  inside ? (
                    <Link href={DONATE_URL} />
                  ) : (
                    <a target="_blank" rel="noopener noreferrer" />
                  )
                }
                href={DONATE_URL}
                className={ITEM}
              >
                <span aria-hidden="true" className="flex text-(--heart)">
                  <CoffeeIcon />
                </span>
                Donate
              </Menu.LinkItem>
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
