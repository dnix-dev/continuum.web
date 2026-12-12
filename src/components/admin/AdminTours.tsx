"use client";

import { useId, useState, useTransition } from "react";
import { switchTour } from "@/app/admin/actions";
import { Switch } from "@/components/ui/Switch";
import { TOURS } from "@/lib/tours";

/** Every tour with a switch. Off means no one is shown it. */
export function AdminTours({ off }: { off: string[] }) {
  const [disabled, setDisabled] = useState(() => new Set(off));
  const [problem, setProblem] = useState(false);
  const [, startTransition] = useTransition();
  const prefix = useId();

  const change = (id: string, on: boolean) => {
    setProblem(false);
    setDisabled((now) => {
      const next = new Set(now);
      if (on) next.delete(id);
      else next.add(id);
      return next;
    });
    startTransition(async () => {
      const done = await switchTour(id, on).catch(() => false);
      if (done) return;
      // Put it back, and say so.
      setProblem(true);
      setDisabled((now) => {
        const next = new Set(now);
        if (on) next.add(id);
        else next.delete(id);
        return next;
      });
    });
  };

  return (
    <section className="mt-[18px]">
      <p className="text-[13.5px] text-secondary">
        Each tour shows once per account. Switch one off to stop it for
        everyone, including accounts that haven’t seen it yet.
      </p>
      {problem && (
        <p role="alert" className="mt-2 text-[13px] text-danger">
          That didn’t save. Reload and try again.
        </p>
      )}
      <ul className="mt-3 flex flex-col overflow-hidden rounded-[20px] border border-border bg-surface">
        {TOURS.map((tour) => (
          <li
            key={tour.id}
            className="flex items-center gap-3.5 border-b border-border px-3.5 py-3 last:border-b-0 min-[640px]:px-5"
          >
            <div className="min-w-0 flex-1">
              <p
                id={`${prefix}-${tour.id}`}
                className="text-[15px] font-semibold text-primary"
              >
                {tour.label}
              </p>
              <p className="text-[13px] text-muted">{tour.about}</p>
            </div>
            <Switch
              aria-labelledby={`${prefix}-${tour.id}`}
              checked={!disabled.has(tour.id)}
              onCheckedChange={(on) => change(tour.id, on)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
