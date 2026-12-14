// The shared-group list's tab and sort are kept only for the trip to a shared
// group and back. Each screen says what is chosen; opening a group saves that,
// and the list picks it up once when it comes back. Anywhere else, it starts
// at its defaults.
const KEY = "continuum-shared-return";
const chosen: Record<string, string> = {};

/** What a list control is set to now. */
export function noteChoice(name: string, value: string) {
  chosen[name] = value;
}

/** Called as a shared group is opened. */
export function rememberForReturn() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(chosen));
  } catch {
    // Storage may be off; the list then starts at its defaults.
  }
}

/** Whether a shared group was opened from a list and not yet come back from. */
export function isReturning(): boolean {
  try {
    return sessionStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

let clearing = false;

/**
 * What a control was set to before a shared group was opened. Screens can
 * mount more than once while the page settles, so the saved choices are kept
 * for a moment and then dropped, rather than taken by the first to ask.
 */
export function takeReturned(name: string): string | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    if (!clearing) {
      clearing = true;
      setTimeout(() => {
        clearing = false;
        sessionStorage.removeItem(KEY);
      }, 3000);
    }
    const value = (JSON.parse(raw) as Record<string, unknown>)[name];
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  }
}
