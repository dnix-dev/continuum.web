"use client";

import { useState } from "react";
import { startDemo } from "@/app/demoActions";
import { Button } from "@/components/ui/Button";

const PROBLEMS = {
  limited: "You've started several demos. Try again in an hour.",
  full: "The demo is full just now. Try again later, or sign up.",
  failed: "The demo couldn't start. Try again.",
};

/** A filled library to look around in, without signing up. */
export function DemoButton({ disabled }: { disabled: boolean }) {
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
    <div className="flex flex-col gap-2 border-t border-border pt-4">
      <Button
        variant="secondary"
        disabled={disabled || starting}
        onClick={() => void start()}
      >
        {starting ? "Preparing your demo…" : "Try the demo"}
      </Button>
      <p className="text-center text-caption text-secondary">
        No sign-up. A sample library that is removed after a day.
      </p>
      {problem && (
        <p role="alert" className="text-center text-caption text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}
