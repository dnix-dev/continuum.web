// Lets buttons elsewhere on the landing page bring up the form they promise.
export type AuthTab = "sign-in" | "sign-up";

export const OPEN_AUTH = "continuum-open-auth";

/** Call from a click, so a phone is willing to open its keyboard. */
export const openAuth = (tab: AuthTab) =>
  window.dispatchEvent(new CustomEvent<AuthTab>(OPEN_AUTH, { detail: tab }));
