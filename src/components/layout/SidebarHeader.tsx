import { CloseIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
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
    <div className="flex items-center justify-between gap-2.5 px-4 pt-4 pb-3">
      <SidebarLogo collapsed={collapsed} onNavigate={onClose} />
      {onClose && (
        <IconButton label="Close menu" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      )}
    </div>
  );
}
