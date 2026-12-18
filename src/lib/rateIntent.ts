// A visitor who presses Rate signs in first. This remembers why, so the app can
// open at the rating card. Kept in localStorage, as the link that confirms a new
// account may open in another tab.

const KEY = "continuum-rate";
const CHANGED = "continuum-rate-changed";
/** Long enough to make an account; after that it is forgotten. */
const LASTS = 60 * 60 * 1000;

function write(value: string | null) {
  try {
    if (value === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch {
    // Without storage, signing in just opens the app as usual.
  }
  window.dispatchEvent(new Event(CHANGED));
}

export const rememberRate = () => write(String(Date.now()));

export const forgetRate = () => write(null);

export function wantsToRate() {
  try {
    return Date.now() - Number(localStorage.getItem(KEY)) < LASTS;
  } catch {
    return false;
  }
}

export function watchRate(changed: () => void) {
  window.addEventListener(CHANGED, changed);
  window.addEventListener("storage", changed);
  return () => {
    window.removeEventListener(CHANGED, changed);
    window.removeEventListener("storage", changed);
  };
}
