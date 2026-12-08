"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import {
  clearInstallPrompt,
  getInstallPrompt,
  subscribeInstallPrompt,
} from "@/lib/installPrompt";
import { CARD } from "./card";

// Neither answer changes while the page is open.
const unchanging = () => () => {};
const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);

/**
 * How to put Continuum on the home screen: a button where the browser can
 * install it, and the Share steps on an iPhone or iPad, which have no button.
 */
export function InstallCard() {
  const prompt = useSyncExternalStore(
    subscribeInstallPrompt,
    getInstallPrompt,
    () => null,
  );
  // Read from the browser; the server draws neither.
  const installed = useSyncExternalStore(unchanging, isInstalled, () => false);
  const ios = useSyncExternalStore(unchanging, isIos, () => false);

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    // Whatever the choice, the prompt can only be used once.
    clearInstallPrompt();
  };

  return (
    <section aria-labelledby="install" className={CARD}>
      <h2 id="install" className="text-[1.0625rem] font-bold">
        Home screen
      </h2>
      {installed ? (
        <p className="mt-[3px] text-[0.84375rem] text-secondary">
          Continuum is on your home screen.
        </p>
      ) : prompt ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.84375rem] text-secondary">
            Open Continuum from your home screen, full screen like an app.
          </p>
          <Button
            className="max-lg:min-h-8 max-lg:text-[12.5px]"
            onClick={() => void install()}
          >Install app</Button>
        </div>
      ) : ios ? (
        <p className="mt-[3px] text-[0.84375rem] text-secondary">
          Tap the Share button in Safari, then Add to Home Screen.
        </p>
      ) : (
        <p className="mt-[3px] text-[0.84375rem] text-secondary">
          Use your browser&apos;s menu to install Continuum, or add it to your
          home screen.
        </p>
      )}
    </section>
  );
}
