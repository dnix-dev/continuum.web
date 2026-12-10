"use client";

import { useEffect, useState } from "react";
import {
  loadShowSharedGroups,
  saveShowSharedGroups,
} from "@/app/app/profileActions";
import { CARD } from "./card";

/** Whether groups other people share show when adding titles. On by default. */
export function SharedGroupsCard() {
  // `null` until the saved choice has loaded.
  const [on, setOn] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    void loadShowSharedGroups().then((value) => setOn(value ?? true));
  }, []);

  const toggle = async () => {
    if (on === null) return;
    const next = !on;
    setOn(next);
    setFailed(false);
    const saved = await saveShowSharedGroups(next);
    if (!saved) {
      setOn(!next);
      setFailed(true);
    }
  };

  return (
    <section aria-labelledby="shared-groups" className={CARD}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="shared-groups" className="text-body font-bold">
            Shared groups
          </h2>
          <p className="mt-[3px] text-[0.84375rem] text-secondary">
            See groups shared by other users when you add titles, and as
            suggestions on an empty dashboard. Turn this off to hide them. Your
            own sharing isn&apos;t affected.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on === true}
          aria-labelledby="shared-groups"
          disabled={on === null}
          onClick={toggle}
          className={`relative inline-flex h-7 w-12 max-lg:h-6 max-lg:w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-(--dur-fast) ease-(--ease) outline-none focus-visible:shadow-(--shadow-add-focus) disabled:opacity-50 motion-reduce:transition-none ${on ? "bg-accent" : "bg-hover"}`}
        >
          <span
            aria-hidden
            className={`size-6 max-lg:size-5 rounded-full bg-surface shadow-card transition-transform duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none ${on ? "translate-x-5 max-lg:translate-x-4" : "translate-x-0"}`}
          />
        </button>
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-[0.84375rem] text-danger">
          That couldn&apos;t be saved. Try again.
        </p>
      )}
    </section>
  );
}
