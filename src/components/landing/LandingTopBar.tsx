"use client";

import { Logo } from "@/components/brand/logo";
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
    <header className="relative z-20 pt-[calc(env(safe-area-inset-top)+1rem)] max-sm:pt-[calc(env(safe-area-inset-top)+10px)]">
      <div className="flex min-h-14 items-center justify-between px-4 max-[21.24rem]:px-2.5 lg:px-8 xl:px-16 2xl:px-24">
        <Logo className="max-[21.24rem]:gap-2 max-[21.24rem]:[&>span:last-child]:text-[19px]" />
        <div className="flex items-center gap-1 max-sm:gap-2.5 max-[21.24rem]:gap-1">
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
              className="flex min-h-11 items-center rounded-md px-3 font-medium whitespace-nowrap text-accent transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover max-sm:min-h-10 max-sm:text-[14px] max-sm:font-semibold max-sm:text-(--accent-strong) max-[21.24rem]:px-1 lg:hidden"
            >
              Sign in
            </a>
          )}
          <AccentMenu />
          <IconButton
            label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setMode(isDark ? "light" : "dark")}
            className="max-sm:size-10"
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </IconButton>
        </div>
      </div>
    </header>
  );
}
