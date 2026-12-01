import { useEffect, useState } from "react";
import { authClient } from "@/lib/authClient";

/**
 * Whether this account signs in with a password; a Google one doesn't.
 * `undefined` until known, or if it can't be asked.
 */
export function useHasPassword() {
  const [has, setHas] = useState<boolean>();

  useEffect(() => {
    let current = true;
    authClient
      .listAccounts()
      .then(({ data }) => {
        if (current && data) {
          setHas(data.some((one) => one.providerId === "credential"));
        }
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, []);

  return has;
}
