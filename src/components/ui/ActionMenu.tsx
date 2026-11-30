"use client";

import { Menu } from "@base-ui/react/menu";
import { useState, type ComponentProps, type Ref } from "react";
import { cn } from "@/lib/cn";
import { MoreIcon } from "./icons";
import { IconButton } from "./IconButton";

export interface MenuAction {
  label: string;
  danger?: boolean;
  onSelect: () => void;
}

/** A ⋮ button with a menu. Keyboard and dismissal come from Base UI. */
export function ActionMenu({
  label,
  actions,
  triggerRef,
  keepFocus,
  hold,
  autoFocus,
  className,
}: {
  label: string;
  actions: MenuAction[];
  triggerRef?: Ref<HTMLButtonElement>;
  /** Return true when the chosen action moves focus somewhere itself. */
  keepFocus?: () => boolean;
  /** For a trigger that can also be held and dragged. */
  hold?: {
    onPointerDown: ComponentProps<"button">["onPointerDown"];
    wasDragged: () => boolean;
    description: string;
  };
  autoFocus?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Menu.Root
      open={open}
      onOpenChange={(next, details) => {
        // A holdable trigger opens on click, not on press.
        if (next && hold && details.reason === "trigger-press") return;
        setOpen(next);
      }}
    >
      <Menu.Trigger
        ref={triggerRef}
        render={<IconButton label={label} className={className} />}
        autoFocus={autoFocus}
        {...(hold && {
          "aria-description": hold.description,
          onPointerDown: hold.onPointerDown,
          onContextMenu: (event) => event.preventDefault(),
          onClick: (event) => {
            // `detail` is 0 for keyboard clicks, which are never drags.
            if (!open && (event.detail === 0 || !hold.wasDragged())) {
              setOpen(true);
            }
          },
        })}
      >
        <MoreIcon />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={4} className="z-20">
          <Menu.Popup
            finalFocus={() => !keepFocus?.()}
            className="min-w-52 rounded-md border border-border bg-raised p-1 shadow-lg"
          >
            {actions.map((action) => (
              <Menu.Item
                key={action.label}
                onClick={action.onSelect}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center rounded-sm px-3 data-highlighted:bg-hover",
                  action.danger && "text-danger",
                )}
              >
                {action.label}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
