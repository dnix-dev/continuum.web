"use client";

import { useState, useTransition, type ReactNode } from "react";
import { moderateUser, type UserAction } from "@/app/admin/actions";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  BanIcon,
  CalendarIcon,
  CardIcon,
  CircleCheckIcon,
  UsersIcon,
  UserXIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { AdminUser } from "@/server/admin/users";
import { plural } from "./groupText";
import { LOCALE } from "@/lib/locale";

const PILL =
  "inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold whitespace-nowrap";

const ACTION =
  "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md px-4 text-[14px] font-semibold whitespace-nowrap disabled:opacity-50 min-[640px]:h-10 min-[640px]:flex-none [&_svg]:size-[18px]";

const QUIET = "bg-hover text-primary hover:bg-selected";
const TINTED =
  "bg-(--soft2) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] hover:brightness-95";
const DANGER =
  "border border-danger/25 bg-danger/10 text-danger hover:bg-danger/15";

function Pill({
  className,
  children,
}: {
  className: string;
  children: string;
}) {
  return (
    <span className={cn(PILL, className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 [&_svg]:size-[15px] [&_svg]:text-muted">
      {icon}
      {children}
    </span>
  );
}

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
    // Below 900px the buttons go under the account.
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-3 rounded-[20px] border border-border bg-surface px-3.5 py-3.5 min-[640px]:gap-x-[18px] min-[640px]:px-[18px] min-[900px]:grid-cols-[auto_minmax(0,1fr)_auto]">
      <Avatar
        name={user.name}
        image={user.image}
        className={cn("size-11 font-bold", user.banned && "bg-muted grayscale")}
      />
      <div className="min-w-0 break-words">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="min-w-0 text-[16.5px] leading-6 font-bold text-primary">
            {user.name}
          </h2>
          {user.isAdmin && (
            <Pill className="border-(--bord) bg-(--soft2) text-(--accent-strong)">
              Admin
            </Pill>
          )}
          {user.banned && (
            <Pill className="border-danger/25 bg-danger/10 text-danger">
              Banned
            </Pill>
          )}
          {user.sharingBlocked && (
            <Pill className="border-(--warn-border) bg-(--warn-bg) text-(--warn-text) [&>span]:bg-(--warn-dot)">
              Sharing blocked
            </Pill>
          )}
        </div>
        <p className="text-[13.5px] break-all text-secondary">{user.email}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[13px] text-secondary">
          <Fact icon={<CalendarIcon />}>
            Joined{" "}
            {new Date(user.joinedAt).toLocaleDateString(LOCALE, {
              dateStyle: "medium",
            })}
          </Fact>
          <Fact icon={<CardIcon />}>{plural(user.titles, "title")}</Fact>
          <Fact icon={<UsersIcon />}>
            {plural(user.sharedGroups, "shared group")}
          </Fact>
        </p>
      </div>
      {!user.isAdmin && (
        <div className="[grid-column:1/-1] flex flex-wrap items-center gap-2 min-[640px]:[grid-column:2] min-[900px]:[grid-column:3] min-[900px]:justify-end">
          {/* A banned account can't share anyway: only the way back. */}
          {user.banned ? (
            <button
              type="button"
              disabled={busy}
              aria-label={`Unban ${user.name}`}
              onClick={() => run("unban")}
              className={cn(ACTION, TINTED)}
            >
              <CircleCheckIcon />
              Unban
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                aria-label={`${user.sharingBlocked ? "Allow" : "Block"} sharing for ${user.name}`}
                onClick={() =>
                  user.sharingBlocked
                    ? run("allowSharing")
                    : setAsking("blockSharing")
                }
                className={cn(ACTION, user.sharingBlocked ? TINTED : QUIET)}
              >
                {user.sharingBlocked ? <UsersIcon /> : <UserXIcon />}
                {user.sharingBlocked ? "Allow sharing" : "Block sharing"}
              </button>
              <button
                type="button"
                disabled={busy}
                aria-label={`Ban ${user.name}`}
                onClick={() => setAsking("ban")}
                className={cn(ACTION, DANGER)}
              >
                <BanIcon />
                Ban
              </button>
            </>
          )}
          {failed && (
            <p role="alert" className="w-full text-[13px] text-danger">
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
