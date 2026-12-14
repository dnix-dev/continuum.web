"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState, type ReactNode } from "react";
import { CloseIcon, PencilIcon } from "@/components/ui/icons";

const BUTTON =
  "fixed z-10 flex size-9 items-center justify-center rounded-md bg-(--lightbox-btn) text-(--lightbox-fg) transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-(--lightbox-btn-hover) focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none [&_svg]:size-[18px]";

/**
 * The shell for looking at one picture: no panel, a near-black veil, the
 * picture in the middle and two glassy buttons in the corners, kept clear of a
 * phone's notch and home bar. A tap on the veil, Escape or the close button
 * closes it. Escape and focus are handled by Base UI.
 */
export function Lightbox({
  title,
  onClose,
  onEdit,
  editLabel,
  children,
}: {
  title: string;
  onClose: () => void;
  /** Adds the pencil in the bottom corner. */
  onEdit?: () => void;
  editLabel?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => !next && setOpen(false)}
      onOpenChangeComplete={(next) => !next && onClose()}
    >
      <Dialog.Portal>
        {/* forceRender: still drawn when opened from inside another dialog. */}
        <Dialog.Backdrop
          forceRender
          className="fixed inset-0 z-30 bg-(--lightbox-scrim) transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
        />
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
          <Dialog.Popup className="pointer-events-auto outline-hidden transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            {children}
            <Dialog.Close
              aria-label="Close"
              className={`${BUTTON} pointer-events-auto top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))]`}
            >
              <CloseIcon />
            </Dialog.Close>
            {onEdit && (
              <button
                type="button"
                aria-label={editLabel ?? "Edit"}
                title={editLabel}
                onClick={onEdit}
                className={`${BUTTON} pointer-events-auto right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))]`}
              >
                <PencilIcon />
              </button>
            )}
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
