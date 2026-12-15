"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { PhoneInstallIcon } from "@/components/ui/icons";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import {
  clearInstallPrompt,
  getInstallPrompt,
  isInstalled,
  subscribeInstallPrompt,
} from "@/lib/installPrompt";
import {
  declineSuggestion,
  isSuggestionDue,
  subscribeSuggestion,
} from "@/lib/installSuggestion";

const unchanging = () => () => {};
// Apple's phones and tablets can't be asked to install; it is done by hand.
// An iPad calls itself a Mac, but a Mac has no touch screen.
const isApplePhone = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** A small card, on a later visit, offering to install Continuum. */
export function InstallSuggestion() {
  const { user } = useAuth();
  const due = useSyncExternalStore(
    subscribeSuggestion,
    isSuggestionDue,
    () => false,
  );
  const prompt = useSyncExternalStore(
    subscribeInstallPrompt,
    getInstallPrompt,
    () => null,
  );
  const installed = useSyncExternalStore(unchanging, isInstalled, () => true);
  const byHand = useSyncExternalStore(unchanging, isApplePhone, () => false);

  // A demo is gone in about 12 hours, so it isn't worth installing for.
  if (!due || installed || !user || isDemoEmail(user.email)) return null;
  if (!prompt && !byHand) return null;

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    // The prompt can only be used once; a "no" there is a "no" here.
    const { outcome } = await prompt.userChoice;
    clearInstallPrompt();
    if (outcome === "dismissed") declineSuggestion();
  };

  return (
    <aside
      aria-label="Install Continuum"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-[20px] border border-border bg-raised p-4 shadow-(--shadow-popover) sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[360px]"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-(--soft) text-accent [&_svg]:size-5"
        >
          <PhoneInstallIcon />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-body font-bold text-primary">
            Install Continuum
          </h2>
          <p className="text-[13.5px] text-secondary">
            {prompt
              ? "Open it from your home screen, full screen like an app."
              : "Tap your browser’s Share button, then “Add to Home Screen”."}
          </p>
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <Button
          variant="soft"
          onClick={declineSuggestion}
          className="flex-1 sm:flex-none"
        >
          {prompt ? "Not now" : "Got it"}
        </Button>
        {prompt && (
          <Button
            onClick={() => void install()}
            className="flex-1 sm:flex-none"
          >
            Install
          </Button>
        )}
      </div>
    </aside>
  );
}
