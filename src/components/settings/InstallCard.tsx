"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { MoreIcon, PhoneInstallIcon, ShareIcon } from "@/components/ui/icons";
import {
  clearInstallPrompt,
  getInstallPrompt,
  subscribeInstallPrompt,
} from "@/lib/installPrompt";
import { PANEL_ACTION } from "./card";
import { PanelText, SettingsPanel } from "./SettingsPanel";

// Doesn't change while the page is open.
const unchanging = () => () => {};
const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** Where a browser keeps "install"; words only, nothing to press. */
function Hint({
  icon,
  browser,
  steps,
}: {
  icon: ReactNode;
  browser: string;
  steps: string;
}) {
  return (
    <li className="flex min-h-7 items-center gap-1.5 rounded-full bg-hover px-3 py-1 text-[12.5px] font-medium text-secondary [&_svg]:size-3.5 [&_svg]:text-accent">
      {icon}
      <b className="font-semibold text-primary">{browser}</b>
      {steps}
    </li>
  );
}

/**
 * How to put Continuum on the home screen: a button where the browser can
 * install it, and where to look in the browser otherwise.
 */
export function InstallCard() {
  const prompt = useSyncExternalStore(
    subscribeInstallPrompt,
    getInstallPrompt,
    () => null,
  );
  // Read from the browser; the server draws neither.
  const installed = useSyncExternalStore(unchanging, isInstalled, () => false);

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    // Whatever the choice, the prompt can only be used once.
    clearInstallPrompt();
  };

  return (
    <SettingsPanel
      id="install"
      icon={<PhoneInstallIcon />}
      title="Home screen"
      asideClassName="col-span-3 row-start-3 mt-3.5 @min-[500px]:col-span-2 @min-[500px]:col-start-2 @min-[860px]:col-span-1 @min-[860px]:col-start-3 @min-[860px]:row-span-2 @min-[860px]:row-start-1 @min-[860px]:mt-0 @min-[860px]:self-center"
      aside={
        !installed &&
        prompt && (
          <Button className={PANEL_ACTION} onClick={() => void install()}>
            Install app
          </Button>
        )
      }
    >
      {installed ? (
        <PanelText>Continuum is on your home screen.</PanelText>
      ) : prompt ? (
        <PanelText>
          Open Continuum from your home screen, full screen like an app.
        </PanelText>
      ) : (
        <>
          <PanelText>
            Use your browser&apos;s menu to install Continuum, or add it to your
            home screen.
          </PanelText>
          <ul className="mt-3 flex flex-wrap gap-2">
            <Hint
              icon={<MoreIcon />}
              browser="Chrome"
              steps="Menu → Install app"
            />
            <Hint
              icon={<ShareIcon />}
              browser="Safari"
              steps="Share → Add to Home Screen"
            />
          </ul>
        </>
      )}
    </SettingsPanel>
  );
}
