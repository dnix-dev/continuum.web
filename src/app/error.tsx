"use client";

import { HomeLink } from "@/components/info/HomeLink";
import { ProblemScreen } from "@/components/info/ProblemScreen";
import { Button } from "@/components/ui/Button";

// Nothing about the error is shown: details stay in the server's log.
export default function Error({ retry }: { retry: () => void }) {
  return (
    <ProblemScreen
      title="Something went wrong"
      description="This page couldn't be shown. Your saved library isn't affected. Try again in a moment."
    >
      <Button onClick={() => retry()}>Try again</Button>
      <HomeLink quiet />
    </ProblemScreen>
  );
}
