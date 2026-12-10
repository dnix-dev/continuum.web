"use client";

import { useState, type RefObject } from "react";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { MoreIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import { useWide } from "@/hooks/useWide";
import { cn } from "@/lib/cn";

const BUTTON =
  "inline-flex size-8 min-[720px]:size-9 min-[1025px]:size-10 shrink-0 items-center justify-center rounded-[12px] bg-hover text-primary outline-none transition-[background-color,scale] duration-(--dur-fast) ease-(--ease) hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] active:scale-[0.97] data-popup-open:bg-surface data-popup-open:text-accent-hover data-popup-open:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5";

/**
 * The title header's ⋮ menu. From 720px it is a popover under the button; on a
 * phone the same actions are a bottom sheet, the options alone.
 */
export function TitleMenu({
  actions,
  triggerRef,
  keepFocus,
}: {
  actions: MenuAction[];
  triggerRef: RefObject<HTMLButtonElement | null>;
  /** True when the chosen action moves focus somewhere itself. */
  keepFocus: () => boolean;
}) {
  const wide = useWide();
  if (wide) {
    return (
      <ActionMenu
        label="More actions"
        className={BUTTON}
        popupClassName="w-[264px] rounded-[18px] p-1.5 shadow-(--shadow-popover)"
        itemClassName="min-h-[42px] px-3 gap-3 font-medium [&_svg]:size-[19px] [&_svg]:text-muted"
        actions={actions}
        triggerRef={triggerRef}
        keepFocus={keepFocus}
      />
    );
  }
  return (
    <SheetMenu
      actions={actions}
      triggerRef={triggerRef}
      keepFocus={keepFocus}
    />
  );
}

function SheetMenu({
  actions,
  triggerRef,
  keepFocus,
}: {
  actions: MenuAction[];
  triggerRef: RefObject<HTMLButtonElement | null>;
  keepFocus: () => boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        aria-label="More actions"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={BUTTON}
      >
        <MoreIcon />
      </button>
      {open && (
        <Modal
          size="sm"
          title="More actions"
          bare
          onClose={() => setOpen(false)}
          finalFocus={triggerRef}
        >
          <div role="menu" aria-label="More actions" className="flex flex-col">
            {actions.map((action, index) => (
              <CloseRow
                key={action.label}
                action={action}
                first={index === 0}
                onPick={() => {
                  // The sheet is gone first, then the action runs: a dialog it
                  // opens takes focus, and anything else leaves it on the button.
                  setOpen(false);
                  action.onSelect();
                  if (!keepFocus()) triggerRef.current?.focus();
                }}
              />
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}

/** One row of the sheet. */
function CloseRow({
  action,
  first,
  onPick,
}: {
  action: MenuAction;
  first: boolean;
  onPick: () => void;
}) {
  return (
    <>
      {action.separatorBefore && (
        <span aria-hidden="true" className="my-1.5 h-px bg-border" />
      )}
      <button
        type="button"
        role="menuitem"
        onClick={onPick}
        autoFocus={first}
        className={cn(
          "flex min-h-[50px] w-full items-center gap-3.5 rounded-[12px] px-3 text-left text-[15.5px] font-medium outline-none hover:bg-hover focus-visible:bg-hover focus-visible:shadow-(--shadow-field-focus) [&_svg]:size-5 [&_svg]:text-muted",
          action.danger && "font-semibold text-danger [&_svg]:text-danger",
        )}
      >
        {action.icon}
        {action.label}
      </button>
    </>
  );
}
