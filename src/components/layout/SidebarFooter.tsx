"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { LogoutIcon, SettingsIcon } from "@/components/ui/icons";
import { LogoutDialog } from "@/components/ui/LogoutDialog";
import { useAuth } from "@/context/AuthProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { UserBadge } from "./UserBadge";

const ROW =
  "flex min-h-11 items-center transition-colors duration-(--dur-fast) ease-(--ease)";

export function SidebarFooter({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { view, showView } = useView();
  const active = view.name === "settings";
  const { user } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const open = () => {
    showView({ name: "settings" });
    onNavigate?.();
  };

  // One row in both states, so the footer is the same height open or closed.
  return (
    <div className="flex items-center gap-2 border-t border-border p-3">
      {collapsed ? (
        // The narrow strip shows the picture alone, which then opens Settings.
        <button
          type="button"
          aria-label="Settings"
          title={user ? `${user.name} (settings)` : "Settings"}
          aria-current={active ? "page" : undefined}
          onClick={open}
          className={cn(
            ROW,
            // The picture 6px in, as when opened.
            "ml-0.5 size-11 justify-center rounded-full",
            active ? "bg-accent-soft" : "hover:bg-hover",
          )}
        >
          {user ? (
            <Avatar name={user.name} image={user.image} />
          ) : (
            <SettingsIcon />
          )}
        </button>
      ) : (
        <>
          {/* The picture, the name and the cog are one button, so Settings is
              anywhere along the bar and the mouse needn't travel. */}
          <button
            type="button"
            aria-label={user ? `${user.name}, settings` : "Settings"}
            title="Settings"
            aria-current={active ? "page" : undefined}
            onClick={open}
            className={cn(
              ROW,
              "min-w-0 flex-1 gap-3 rounded-full pr-3 pl-1.5 text-left",
              active ? "bg-accent-soft" : "hover:bg-hover",
            )}
          >
            {user && <UserBadge user={user} />}
            {!user && (
              <span className="min-w-0 flex-1 font-medium">Settings</span>
            )}
            <span aria-hidden="true" className="text-secondary">
              <SettingsIcon />
            </span>
          </button>
          {/* Only while open: a quick way out, on a red ground. A mouse
              over it widens it to say "Log out" beside the icon, like the status
              badges; touch screens keep the icon alone. */}
          <button
            type="button"
            aria-label="Log out"
            title="Log out"
            onClick={() => setLeaving(true)}
            className="group/out inline-flex h-9 shrink-0 items-center rounded-full bg-danger text-on-danger transition-colors duration-(--dur-fast) ease-(--ease) hover:brightness-90"
          >
            <span className="inline-flex size-9 shrink-0 items-center justify-center">
              <LogoutIcon />
            </span>
            <span
              aria-hidden="true"
              className="max-w-0 overflow-hidden text-caption font-medium whitespace-nowrap opacity-0 transition-[max-width,opacity,padding,margin] duration-(--dur-base) ease-(--ease) [@media(hover:hover)]:group-hover/out:-ml-1.5 [@media(hover:hover)]:group-hover/out:max-w-20 [@media(hover:hover)]:group-hover/out:pr-3.5 [@media(hover:hover)]:group-hover/out:opacity-100"
            >
              Log out
            </span>
          </button>
        </>
      )}
      {leaving && <LogoutDialog onCancel={() => setLeaving(false)} />}
    </div>
  );
}
