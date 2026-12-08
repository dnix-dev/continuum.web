"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import { Button } from "./Button";
import { Modal, MODAL_BUTTON } from "./modal/Modal";

/**
 * A modal "are you sure?". Anything that loses something uses the red button
 * and starts on Cancel, so Enter never deletes by accident; a reversible
 * choice (`destructive` false) uses the accent button and starts on it.
 */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  returnFocus,
  destructive = true,
}: {
  title: string;
  /** Plain words, or marked-up ones such as a name in bold. */
  message: ReactNode;
  /** Words, with an icon before them if wanted. */
  confirmLabel: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  /** Where focus goes once the dialog closes. */
  returnFocus?: RefObject<HTMLElement | null>;
  destructive?: boolean;
}) {
  const cancel = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);

  return (
    <Modal
      size="sm"
      alert={destructive}
      title={title}
      onClose={onCancel}
      initialFocus={destructive ? cancel : confirm}
      finalFocus={returnFocus}
      footer={
        <>
          <Button
            ref={cancel}
            variant="soft"
            className={MODAL_BUTTON}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            ref={confirm}
            variant={destructive ? "danger" : "primary"}
            className={MODAL_BUTTON}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="break-words">{message}</div>
    </Modal>
  );
}
