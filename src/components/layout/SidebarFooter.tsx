"use client";

import { Avatar } from "@/components/ui/Avatar";
import { SettingsIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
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

  return (
    <div className="flex items-center gap-2 border-t border-border p-3">
      {user && (
        <div className="min-w-0 flex-1 pl-1.5">
          <UserBadge user={user} />
        </div>
      )}
      <IconButton
        label="Settings"
        aria-current={active ? "page" : undefined}
        className={cn(active && "bg-accent-soft text-primary")}
        onClick={open}
      >
        <SettingsIcon />
      </IconButton>
    </div>
  );
}
