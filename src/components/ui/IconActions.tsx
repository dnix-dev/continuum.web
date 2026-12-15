import type { MenuAction } from "./ActionMenu";
import { cn } from "@/lib/cn";
import { IconButton } from "./IconButton";
import { Tip } from "./tip";

/**
 * A menu's actions as icon buttons in a row, for a phone where the ⋮ is used.
 * Each action needs an icon; its label is kept for screen readers and as a tooltip.
 */
export function IconActions({
  actions,
  buttonClassName,
}: {
  actions: MenuAction[];
  /** Extra classes for each button, e.g. a taller size on a desktop. */
  buttonClassName?: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {actions.map((action) => {
        const button = (
          <IconButton
            key={action.label}
            label={action.label}
            // The hover hint below replaces the browser's own.
            title={action.tip ? undefined : action.label}
            onClick={action.onSelect}
            className={cn(
              action.short
                ? "h-8 w-auto gap-1.5 rounded-[10px] bg-hover px-2.5 text-xs font-semibold text-primary hover:bg-selected [&_svg]:size-3.5"
                : "size-8 rounded-[10px] bg-hover text-secondary hover:bg-selected hover:text-primary [&_svg]:size-4",
              buttonClassName,
            )}
          >
            {action.icon}
            {action.short}
          </IconButton>
        );
        return action.tip ? (
          <Tip key={action.label} label={action.tip}>
            {button}
          </Tip>
        ) : (
          button
        );
      })}
    </div>
  );
}
