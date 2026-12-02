"use client";

import Link from "next/link";
import { openAuth } from "@/components/auth/openAuth";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useAuth } from "@/context/AuthProvider";
import { useTheme } from "@/context/ThemeProvider";
import { AccentMenu } from "./AccentMenu";

export function LandingTopBar() {
  const { isDark, setMode } = useTheme();
  const { user } = useAuth();

  // Part of the banner: no background, and it scrolls away with it.
  return (
    <header className="relative z-20 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="flex min-h-14 items-center justify-between px-4 lg:px-8 xl:px-16 2xl:px-24">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-sm text-title font-semibold"
        >
          {/* The app's own icon, from /favicon.ico. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/favicon.ico"
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-sm"
          />
          Continuum
        </Link>
        <div className="flex items-center gap-1">
          {/* On phones the form is below the fold; wider screens show it.
              A plain link, so a second tap scrolls there again. */}
          {!user && (
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a
              href="/#sign-in"
              // Also back to the Sign in tab, if Sign up was chosen.
              onClick={() => {
                if (document.getElementById("sign-in")) openAuth("sign-in");
              }}
              className="flex min-h-11 items-center rounded-md px-3 font-medium text-accent transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover lg:hidden"
            >
              Sign in
            </a>
          )}
          <AccentMenu />
          <IconButton
            label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setMode(isDark ? "light" : "dark")}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </IconButton>
        </div>
      </div>
    </header>
  );
}
