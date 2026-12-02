"use client";

import { Avatar } from "@/components/ui/Avatar";
import { SettingsIcon } from "@/components/ui/icons";
import { useAuth } from "@/context/AuthProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { UserBadge } from "./UserBadge";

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
  const open = () => {
    showView({ name: "settings" });
    onNavigate?.();
  };

  // The narrow strip shows the picture alone, which then opens Settings.
  if (collapsed) {
    return (
      <div className="flex border-t border-border p-3">
        <button
          type="button"
          aria-label="Settings"
          title={user ? `${user.name} (settings)` : "Settings"}
          aria-current={active ? "page" : undefined}
          onClick={open}
          className={cn(
            // As tall as the opened footer, and the picture 6px in, where it sits
            // when opened too.
            "ml-0.5 flex size-11 items-center justify-center rounded-full transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover",
            active && "bg-accent-soft",
          )}
        >
          {user ? (
            <Avatar name={user.name} image={user.image} />
          ) : (
            <SettingsIcon />
          )}
        </button>
      </div>
    );
  }

  // The picture, the name and the cog are one button, so Settings is anywhere
  // along the bar and the mouse needn't travel to a small icon at the end.
  return (
    <div className="border-t border-border p-3">
      <button
        type="button"
        aria-label={user ? `${user.name}, settings` : "Settings"}
        title="Settings"
        aria-current={active ? "page" : undefined}
        onClick={open}
        className={cn(
          // 6px in, so the picture sits where it does in the narrow strip.
          "flex min-h-11 w-full items-center gap-3 rounded-full pr-3 pl-1.5 text-left transition-colors duration-(--dur-fast) ease-(--ease)",
          active ? "bg-accent-soft" : "hover:bg-hover",
        )}
      >
        {user && <UserBadge user={user} />}
        {!user && <span className="min-w-0 flex-1 font-medium">Settings</span>}
        <span aria-hidden="true" className="text-secondary">
          <SettingsIcon />
        </span>
      </button>
    </div>
  );
}
