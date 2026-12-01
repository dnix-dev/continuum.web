import { SidebarFooter } from "./SidebarFooter";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarLibrary } from "./SidebarLibrary";

/**
 * Shared by the desktop sidebar (collapsible) and the mobile drawer. In the
 * drawer, search and ＋ are left to the top bar.
 */
export function Sidebar({
  collapsed = false,
  onToggleCollapsed,
  onClose,
}: {
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <SidebarHeader
        collapsed={collapsed}
        onToggleCollapsed={onToggleCollapsed}
        onClose={onClose}
      />
      <SidebarLibrary
        collapsed={collapsed}
        showSearch={!onClose}
        onNavigate={onClose}
        onExpand={onToggleCollapsed}
      />
      <SidebarFooter collapsed={collapsed} onNavigate={onClose} />
    </div>
  );
}
