import { useSyncExternalStore } from "react";

const read = () => new URLSearchParams(window.location.search).get("error");

/** Why a trip to Google ended back here, from the `?error=` in the address. */
export function useReturnError() {
  const code = useSyncExternalStore(
    () => () => {},
    read,
    () => null,
  );
  if (!code) return "";
  // Back from the link in a confirmation email that didn't work.
  if (/token/i.test(code)) {
    return "That link has expired or was already used. Sign in and we'll send a new one.";
  }
  return code === "account_not_linked"
    ? "That email already has a password. Sign in with it instead."
    : "Couldn't connect to Google. Try again.";
}
