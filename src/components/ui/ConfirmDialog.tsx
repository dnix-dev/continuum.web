"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useRef, type RefObject } from "react";
import { Button } from "./Button";

/**
 * A modal "are you sure?" for actions that lose progress. Base UI traps focus
 * and handles Escape; tapping the backdrop doesn't dismiss it.
 */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  returnFocus,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Where focus goes once the dialog closes. */
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const cancel = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog.Root open onOpenChange={(open) => !open && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <AlertDialog.Popup
          // Cancel takes focus, so Enter never deletes by accident.
          initialFocus={cancel}
          finalFocus={returnFocus}
          className="fixed top-1/2 left-1/2 z-30 flex max-h-[85dvh] w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto rounded-lg bg-raised p-5 shadow-lg"
        >
          <AlertDialog.Title className="text-title font-semibold">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="break-words text-secondary">
            {message}
          </AlertDialog.Description>
          <div className="mt-2 flex justify-end gap-2">
            <Button ref={cancel} variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button variant="danger" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
