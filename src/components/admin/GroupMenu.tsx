"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { moderateGroup, type GroupAction } from "@/app/admin/actions";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { AdminGroup } from "@/server/admin/groups";

/** What can be done to a group. Ending a link can't be undone, so it asks. */
export function GroupMenu({ group }: { group: AdminGroup }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);

  const run = (action: GroupAction) => {
    if (busy) return;
    startTransition(async () => {
      setFailed(!(await moderateGroup(action, group.id).catch(() => false)));
    });
  };

  const actions: MenuAction[] = [
    ...(group.token
      ? [
          {
            label: "View group",
            onSelect: () => router.push(`/share/${group.token}`),
          },
        ]
      : []),
    {
      label: group.hidden ? "Restore" : "Hide",
      onSelect: () => run(group.hidden ? "restore" : "hide"),
    },
    ...(group.reports.length && !group.hidden
      ? [{ label: "Dismiss reports", onSelect: () => run("dismiss") }]
      : []),
    ...(group.token
      ? [
          {
            label: "End link",
            danger: true,
            separatorBefore: true,
            onSelect: () => setAsking(true),
          },
        ]
      : []),
  ];

  return (
    <>
      <ActionMenu
        label={`Actions for ${group.name}`}
        actions={actions}
        className="shrink-0"
      />
      {failed && (
        <span role="alert" className="sr-only">
          That didn’t work. Reload and try again.
        </span>
      )}
      {asking && (
        <ConfirmDialog
          title="End this share link?"
          message={`The link to “${group.name}” stops working and followers get no more updates. Copies people made stay.`}
          confirmLabel="End link"
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            run("end");
          }}
        />
      )}
    </>
  );
}
