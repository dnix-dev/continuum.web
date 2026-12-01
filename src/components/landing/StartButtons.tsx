"use client";

import { DemoButton } from "@/components/auth/DemoButton";
import { openAuth } from "@/components/auth/openAuth";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** The two ways in for someone new: look around first, or sign up. */
export function StartButtons({ centred }: { centred?: boolean }) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2",
        centred ? "items-center" : "items-start",
      )}
    >
      <div
        className={cn(
          "flex w-full gap-2 *:flex-1 sm:*:flex-none",
          centred && "justify-center",
        )}
      >
        <DemoButton />
        <Button
          variant="secondary"
          className="sm:px-6"
          onClick={() => openAuth("sign-up")}
        >
          Create account
        </Button>
      </div>
      <p className="text-caption text-pretty text-secondary">
        The demo needs no sign-up and is removed after a day.
      </p>
    </div>
  );
}
