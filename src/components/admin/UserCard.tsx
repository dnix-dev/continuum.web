"use client";

import { useState, useTransition } from "react";
import { moderateUser, type UserAction } from "@/app/admin/actions";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { AdminUser } from "@/server/admin/users";

const PILL =
  "rounded-full px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap";

/** One account. Banning and blocking end links for good, so both ask. */
export function UserCard({ user }: { user: AdminUser }) {
  const [busy, startTransition] = useTransition();
  const [asking, setAsking] = useState<"ban" | "blockSharing">();
  const [failed, setFailed] = useState(false);

  const run = (action: UserAction) =>
    startTransition(async () => {
      setFailed(!(await moderateUser(action, user.id).catch(() => false)));
    });

  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <Avatar name={user.name} image={user.image} className="size-11" />
        <div className="min-w-0 flex-1 break-words">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="min-w-0 text-body font-semibold text-primary">
              {user.name}
            </h2>
            {user.isAdmin && (
              <span className={`${PILL} bg-accent-soft text-primary`}>
                Admin
              </span>
            )}
            {user.banned && (
              <span className={`${PILL} bg-hover text-danger`}>Banned</span>
            )}
            {user.sharingBlocked && (
              <span className={`${PILL} bg-hover text-secondary`}>
                Sharing blocked
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] text-secondary">{user.email}</p>
          <p className="text-[13px] text-muted">
            Joined{" "}
            {new Date(user.joinedAt).toLocaleDateString("en-US", {
              dateStyle: "medium",
            })}{" "}
            · {user.titles} {user.titles === 1 ? "title" : "titles"} ·{" "}
            {user.sharedGroups} shared{" "}
            {user.sharedGroups === 1 ? "group" : "groups"}
          </p>
        </div>
      </div>
      {!user.isAdmin && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="soft"
            disabled={busy}
            onClick={() =>
              user.sharingBlocked
                ? run("allowSharing")
                : setAsking("blockSharing")
            }
          >
            {user.sharingBlocked ? "Allow sharing" : "Block sharing"}
          </Button>
          <Button
            variant={user.banned ? "soft" : "danger"}
            disabled={busy}
            onClick={() => (user.banned ? run("unban") : setAsking("ban"))}
          >
            {user.banned ? "Unban" : "Ban"}
          </Button>
          {failed && (
            <p role="alert" className="text-[13px] text-danger">
              That didn’t work. Reload and try again.
            </p>
          )}
        </div>
      )}
      {asking && (
        <ConfirmDialog
          title={asking === "ban" ? "Ban this account?" : "Block sharing?"}
          message={
            asking === "ban"
              ? `${user.email} is signed out everywhere and can’t sign in. Their share links end for good. Their library is kept.`
              : `${user.email} can’t share groups, and the links they have now end for good.`
          }
          confirmLabel={asking === "ban" ? "Ban" : "Block sharing"}
          onCancel={() => setAsking(undefined)}
          onConfirm={() => {
            setAsking(undefined);
            run(asking);
          }}
        />
      )}
    </li>
  );
}
