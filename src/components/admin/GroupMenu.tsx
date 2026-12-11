"use client";

import { useState, useTransition } from "react";
import { moderateGroup, type GroupAction } from "@/app/admin/actions";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  UnlinkIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { AdminGroup } from "@/server/admin/groups";

/** What can be done to a group. Stopping sharing can't be undone, so it asks. */
export function GroupMenu({
  group,
  className,
}: {
  group: AdminGroup;
  /** For the ⋮ button. */
  className?: string;
}) {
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
    {
      label: group.hidden ? "Show in public lists" : "Hide from public lists",
      icon: group.hidden ? <EyeIcon /> : <EyeOffIcon />,
      onSelect: () => run(group.hidden ? "restore" : "hide"),
    },
    ...(group.reports.length && !group.hidden
      ? [
          {
            label: "Dismiss reports",
            icon: <CheckIcon />,
            onSelect: () => run("dismiss"),
          },
        ]
      : []),
    ...(group.token
      ? [
          {
            label: "Stop sharing",
            icon: <UnlinkIcon />,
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
        label={`More actions for ${group.name}`}
        actions={actions}
        className={cn("shrink-0", className)}
        popupClassName="w-[230px] min-w-0 rounded-[18px] shadow-(--shadow-popover)"
        itemClassName="min-h-10 gap-3 px-3 text-[14px] font-medium [&_svg]:size-[18px]"
      />
      {failed && (
        <span role="alert" className="sr-only">
          That didn’t work. Reload and try again.
        </span>
      )}
      {asking && (
        <ConfirmDialog
          title="Stop sharing this group?"
          message={`The link to “${group.name}” stops working and followers get no more updates. Copies people made stay.`}
          confirmLabel="Stop sharing"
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
