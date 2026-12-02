import { CloseIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";
import { SidebarLogo } from "./SidebarLogo";

export function SidebarHeader({
  collapsed,
  onClose,
}: {
  collapsed: boolean;
  /** The drawer's close button. */
  onClose?: () => void;
}) {
  return (
    <div
      className={cn(
        // Left-aligned in both states: centring in a strip that is still
        // growing would slide the logo across as the sidebar opens.
        "flex items-center justify-between gap-2 p-3",
      )}
    >
      <SidebarLogo collapsed={collapsed} onNavigate={onClose} />
      {onClose && (
        <IconButton label="Close menu" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      )}
    </div>
  );
}
