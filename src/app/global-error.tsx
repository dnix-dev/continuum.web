"use client";

import { useEffect } from "react";
import { HomeLink } from "@/components/info/HomeLink";
import { ProblemScreen } from "@/components/info/ProblemScreen";
import { Button } from "@/components/ui/Button";
import { savedTheme } from "@/lib/theme";
import "./globals.css";

/** For when the frame around every page fails, so it brings its own. */
export default function GlobalError({ retry }: { retry: () => void }) {
  // The script that sets the theme belongs to the frame that failed.
  useEffect(() => {
    Object.assign(document.documentElement.dataset, savedTheme());
  }, []);

  return (
    <html lang="en" data-mode="light" data-accent="blue">
      <body>
        <title>Something went wrong · Continuum</title>
        <ProblemScreen
          title="Something went wrong"
          description="Continuum couldn't be shown. Your saved library isn't affected. Try again in a moment."
        >
          <Button onClick={() => retry()}>Try again</Button>
          <HomeLink quiet />
        </ProblemScreen>
      </body>
    </html>
  );
}
