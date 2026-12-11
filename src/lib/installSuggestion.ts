// When to suggest installing the app: not on the first visit, and not for a
// while after being turned down. Remembered on this device only.
const VISITS = "continuum-visits";
const COUNTED = "continuum-visit-counted";
const DECLINED = "continuum-install-declined";
export const QUIET_DAYS = 30;

export const shouldSuggest = (
  visits: number,
  declinedAt: number,
  now: number,
) => visits >= 2 && now - declinedAt >= QUIET_DAYS * 86_400_000;

// Worked out once for the page, then only changed by turning it down.
let due: boolean | undefined;
const listeners = new Set<() => void>();

function read() {
  try {
    let visits = Number(localStorage.getItem(VISITS)) || 0;
    // A reload is the same visit.
    if (!sessionStorage.getItem(COUNTED)) {
      sessionStorage.setItem(COUNTED, "1");
      localStorage.setItem(VISITS, String(++visits));
    }
    const declined = Number(localStorage.getItem(DECLINED)) || 0;
    return shouldSuggest(visits, declined, Date.now());
  } catch {
    // Without storage it would ask every time, so it never does.
    return false;
  }
}

export const isSuggestionDue = () => (due ??= read());

export function declineSuggestion() {
  due = false;
  try {
    localStorage.setItem(DECLINED, String(Date.now()));
  } catch {}
  listeners.forEach((listener) => listener());
}

export function subscribeSuggestion(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
