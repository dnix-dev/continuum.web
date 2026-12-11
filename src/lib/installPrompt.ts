/** The install prompt Chrome and Edge offer for a web app. */
export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Browsers fire the prompt once, early on, often before any card is on screen,
// so it is kept here from the moment the app loads and not only when asked.
let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

const tell = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    tell();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    tell();
  });
}

export const getInstallPrompt = () => deferred;

/** Used once a prompt has been answered: it can only be shown once. */
export function clearInstallPrompt() {
  deferred = null;
  tell();
}

export function subscribeInstallPrompt(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Opened from the home screen, as an app. */
export const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
