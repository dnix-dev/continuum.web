"use client";

import { Button } from "@/components/ui/Button";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { LinkedText } from "./LinkedText";

/** A film's whole note, to read; editing it is a button away. */
export function FilmNoteDialog({
  title,
  note,
  onEdit,
  onClose,
}: {
  title: string;
  note: string;
  onEdit: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      size="sm"
      title={title}
      description="Note"
      onClose={onClose}
      footer={
        <Button variant="soft" className={MODAL_BUTTON} onClick={onEdit}>
          Edit note
        </Button>
      }
    >
      <LinkedText value={note} className="text-primary" />
    </Modal>
  );
}
