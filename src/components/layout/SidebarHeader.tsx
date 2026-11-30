import { CloseIcon, PanelIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";
import { HomeLogo } from "./HomeLogo";

export function SidebarHeader({
  collapsed,
  onToggleCollapsed,
  onClose,
}: {
  collapsed: boolean;
  onToggleCollapsed?: () => void;
  onClose?: () => void;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 p-3",
        collapsed ? "flex-col" : "justify-between pl-3",
      )}
    >
      <HomeLogo collapsed={collapsed} onNavigate={onClose} />
      {onToggleCollapsed && (
        <IconButton
          label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          onClick={onToggleCollapsed}
        >
          <PanelIcon />
        </IconButton>
      )}
      {onClose && (
        <IconButton label="Close menu" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      )}
    </div>
  );
}
