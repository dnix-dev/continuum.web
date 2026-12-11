import { useEffect, useRef, useState } from "react";
import { fetchLibrary, saveLibrary } from "@/app/app/actions";
import type { LibraryData, LibraryOp, SaveResult } from "@/lib/libraryOps";

export const FAILED = "That change couldn't be saved, so it was undone.";
export const OFFLINE = "Couldn't save. Check your connection, then refresh.";

// Lets log out wait for changes still on their way.
let latest: Promise<unknown> = Promise.resolve();
export const savesSettled = () => latest;

/**
 * Sends changes one at a time, in order. If one fails, the changes queued
 * behind it are dropped and the library is reloaded as the server has it.
 */
export function useSaveQueue(onReload: (data: LibraryData) => void) {
  const [error, setError] = useState("");
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const failures = useRef(0);
  const pending = useRef(0);

  // Warn before closing the page with changes unsent.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (pending.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const recover = async () => {
    failures.current++;
    try {
      const data = await fetchLibrary();
      // A full load on purpose: it drops the account's data from memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (!data) return window.location.assign("/");
      onReload(data);
      setError(FAILED);
    } catch {
      setError(OFFLINE);
    }
  };

  const save = (op: LibraryOp): Promise<SaveResult> => {
    const startedAt = failures.current;
    pending.current++;
    const result = chain.current.then(async (): Promise<SaveResult> => {
      const dropped = { ok: false, reason: "failed" } as const;
      // Made on top of a change that didn't save.
      if (failures.current !== startedAt) return dropped;
      let outcome: SaveResult;
      try {
        outcome = await saveLibrary(op);
      } catch {
        outcome = dropped;
      }
      if (!outcome.ok) {
        // A full load on purpose: it drops the account's data from memory.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        if (outcome.reason === "signed-out") window.location.assign("/");
        else await recover();
      }
      return outcome;
    });
    chain.current = result.finally(() => pending.current--);
    latest = chain.current;
    return result;
  };

  return { save, error, dismissError: () => setError("") };
}
