"use client";

import { useState, useTransition } from "react";
import { moderateGroup, type GroupAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

/** The buttons on one group. Ending a link can't be undone, so it asks. */
export function GroupActions({
  id,
  name,
  hidden,
  reported,
  linked,
}: {
  id: string;
  name: string;
  hidden: boolean;
  reported: boolean;
  linked: boolean;
}) {
  const [busy, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);

  const run = (action: GroupAction) =>
    startTransition(async () => {
      setFailed(!(await moderateGroup(action, id).catch(() => false)));
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="soft"
        disabled={busy}
        onClick={() => run(hidden ? "restore" : "hide")}
      >
        {hidden ? "Restore" : "Hide"}
      </Button>
      {reported && !hidden && (
        <Button variant="soft" disabled={busy} onClick={() => run("dismiss")}>
          Dismiss reports
        </Button>
      )}
      {linked && (
        <Button
          variant="danger"
          disabled={busy}
          onClick={() => setAsking(true)}
        >
          End link
        </Button>
      )}
      {failed && (
        <p role="alert" className="text-[13px] text-danger">
          That didn’t work. Reload and try again.
        </p>
      )}
      {asking && (
        <ConfirmDialog
          title="End this share link?"
          message={`The link to “${name}” stops working and followers get no more updates. Copies people made stay.`}
          confirmLabel="End link"
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            run("end");
          }}
        />
      )}
    </div>
  );
}
