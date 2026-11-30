"use client";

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

  return (
    <div
      className={cn(
        "flex items-center gap-2 border-t border-border p-3",
        collapsed && "flex-col",
      )}
    >
      {user && <UserBadge user={user} collapsed={collapsed} />}
      <IconButton
        label="Settings"
        aria-current={active ? "page" : undefined}
        className={cn(active && "bg-accent-soft text-primary")}
        onClick={() => {
          showView({ name: "settings" });
          onNavigate?.();
        }}
      >
        <SettingsIcon />
      </IconButton>
    </div>
  );
}
