import type { MenuAction } from "./ActionMenu";
import { IconButton } from "./IconButton";

/**
 * A menu's actions as icon buttons in a row, for a phone where the ⋮ is used.
 * Each action needs an icon; its label is kept for screen readers and as a tooltip.
 */
export function IconActions({ actions }: { actions: MenuAction[] }) {
  return (
    <div className="flex items-center gap-1.5">
      {actions.map((action) => (
        <IconButton
          key={action.label}
          label={action.label}
          onClick={action.onSelect}
          className="size-8 rounded-[10px] bg-hover text-secondary hover:bg-selected hover:text-primary [&_svg]:size-4"
        >
          {action.icon}
        </IconButton>
      ))}
    </div>
  );
}
