"use client";

import { Menu } from "@base-ui/react/menu";
import {
  Fragment,
  useImperativeHandle,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "@/lib/cn";
import { MoreIcon } from "./icons";
import { IconButton } from "./IconButton";
import { Tip } from "./tip";

export interface MenuAction {
  label: string;
  /** Shown before the label. */
  icon?: ReactNode;
  /** Words shown beside the icon in an icon row, in place of the label alone. */
  short?: string;
  /** A hover hint for its menu item or icon-row button. */
  tip?: string;
  /** Replaces the default hover colour of the item. */
  className?: string;
  danger?: boolean;
  /** A hairline above this item, setting it apart from the rest. */
  separatorBefore?: boolean;
  /** Draws the row as a switch, on or off, in place of a plain action. */
  toggle?: boolean;
  onSelect: () => void;
}

/** The item with its hover hint, when it has one. */
const MaybeTip = ({
  label,
  children,
}: {
  label?: string;
  children: ReactElement;
}) => (label ? <Tip label={label}>{children}</Tip> : children);

/** A ⋮ button with a menu. Keyboard and dismissal come from Base UI. */
export function ActionMenu({
  label,
  info,
  actions,
  triggerRef,
  openRef,
  keepFocus,
  hold,
  autoFocus,
  className,
  trigger,
  popupClassName,
  itemClassName,
  infoIcon,
}: {
  /** For every item, such as a height. */
  itemClassName?: string;
  /** Shown before the line of facts. */
  infoIcon?: ReactNode;
  /** For the menu itself, such as a width. */
  popupClassName?: string;
  label: string;
  /** A line of facts shown above the actions. */
  info?: string;
  actions: MenuAction[];
  /** What opens the menu, in place of the ⋮ button. Its className is the button's. */
  trigger?: ReactNode;
  triggerRef?: Ref<HTMLButtonElement>;
  /** Opens the menu from outside: a row held down. */
  openRef?: Ref<() => void>;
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
  useImperativeHandle(openRef, () => () => setOpen(true), []);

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
        render={
          trigger ? (
            <button type="button" aria-label={label} className={className} />
          ) : (
            <IconButton label={label} className={className} />
          )
        }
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
        {trigger ?? <MoreIcon />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={6} className="z-20">
          <Menu.Popup
            // Opened by a hold, its words are not for selecting by touch.
            data-hold-menu
            finalFocus={() => !keepFocus?.()}
            className={cn(
              "min-w-56 rounded-[16px] border border-border bg-raised p-1.5 shadow-lg transition-[opacity,translate] duration-(--dur-fast) outline-none data-ending-style:-translate-y-1 data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none",
              popupClassName,
            )}
          >
            <Menu.Group className="flex flex-col gap-1.5">
              {info && (
                <Menu.GroupLabel className="mb-1.5 flex items-center gap-2 border-b border-border px-3.5 py-2.5 text-caption text-secondary [&_svg]:size-3.5 [&_svg]:shrink-0">
                  {infoIcon}
                  {info}
                </Menu.GroupLabel>
              )}
              {actions.map((action) =>
                action.toggle !== undefined ? (
                  <Menu.CheckboxItem
                    key={action.label}
                    checked={action.toggle}
                    onCheckedChange={action.onSelect}
                    closeOnClick
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-3.5 rounded-[12px] px-3.5 text-[14.5px] [&_svg]:size-4",
                      action.className ?? "data-highlighted:bg-hover",
                    )}
                  >
                    {action.icon}
                    {action.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "ml-auto flex h-[22px] w-9 shrink-0 items-center rounded-full p-[3px]",
                        action.toggle ? "bg-accent" : "bg-selected",
                      )}
                    >
                      <span
                        className={cn(
                          "size-4 rounded-full bg-(--pill-bg-solid) shadow-sm transition-transform duration-150 motion-reduce:transition-none",
                          action.toggle && "translate-x-3.5",
                        )}
                      />
                    </span>
                  </Menu.CheckboxItem>
                ) : (
                  <Fragment key={action.label}>
                    {action.separatorBefore && (
                      <Menu.Separator className="mx-1 my-px h-px bg-border" />
                    )}
                    <MaybeTip label={action.tip}>
                      <Menu.Item
                        onClick={action.onSelect}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center gap-3.5 rounded-[12px] px-3.5 text-[14.5px] [&_svg]:size-4",
                          itemClassName,
                          action.danger && "text-danger",
                          // Last, so an item can take another red.
                          action.className ?? "data-highlighted:bg-hover",
                        )}
                      >
                        {action.icon}
                        {action.label}
                      </Menu.Item>
                    </MaybeTip>
                  </Fragment>
                ),
              )}
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
