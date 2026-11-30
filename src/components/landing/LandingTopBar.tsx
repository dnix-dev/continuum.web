"use client";

import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useTheme } from "@/context/ThemeProvider";

export function LandingTopBar() {
  const { isDark, setMode } = useTheme();

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-glass pt-[env(safe-area-inset-top)] backdrop-blur-glass">
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between px-4 lg:px-8">
        <span className="text-title font-semibold">Continuum</span>
        <IconButton
          label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => setMode(isDark ? "light" : "dark")}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </IconButton>
      </div>
    </header>
  );
}
