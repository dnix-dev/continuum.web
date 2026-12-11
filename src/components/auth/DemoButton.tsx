"use client";

import { useState, type ReactNode } from "react";
import { startDemo } from "@/app/demoActions";
import { Button } from "@/components/ui/Button";

const PROBLEMS = {
  limited: "You've started several demos. Try again in an hour.",
  full: "The demo is full just now. Try again later, or sign up.",
  failed: "The demo couldn't start. Try again.",
};

/** A filled library to look around in, without signing up. */
export function DemoButton({
  variant,
  className,
  trailing,
}: {
  variant?: "primary" | "soft";
  className?: string;
  /** Drawn after the words, such as an arrow. */
  trailing?: ReactNode;
}) {
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState("");

  const start = async () => {
    setStarting(true);
    setProblem("");
    const result = await startDemo().catch(() => "failed" as const);
    if (result === "ok") {
      // A full load, so the app starts with the new session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      return window.location.assign("/app");
    }
    setProblem(PROBLEMS[result]);
    setStarting(false);
  };

  return (
    <div className="flex flex-col gap-1">
      <Button
        variant={variant}
        className={className ?? "sm:px-8"}
        disabled={starting}
        onClick={() => void start()}
      >
        {starting ? "Preparing your demo…" : "Try the demo"}
        {trailing}
      </Button>
      {problem && (
        <p role="alert" className="text-caption text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}
