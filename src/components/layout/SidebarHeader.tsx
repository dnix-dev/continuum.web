import { CloseIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";
import { HomeLogo } from "./HomeLogo";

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
        "flex items-center gap-2 p-3",
        collapsed ? "justify-center" : "justify-between",
      )}
    >
      <HomeLogo collapsed={collapsed} onNavigate={onClose} />
      {onClose && (
        <IconButton label="Close menu" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      )}
    </div>
  );
}
