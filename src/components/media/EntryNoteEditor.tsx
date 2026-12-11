import { NoteEditor } from "./NoteEditor";

/** Replaces a film's row while its note is being written. */
export function EntryNoteEditor({
  note,
  title,
  onSave,
  onClose,
}: {
  note: string;
  title: string;
  /** An empty string removes the note. */
  onSave: (note: string) => void;
  onClose: () => void;
}) {
  return (
    <NoteEditor
      notes={note}
      autoFocus
      label={`Note on ${title}`}
      className="my-1"
      onSave={(text) => {
        onSave(text);
        onClose();
      }}
      onCancel={onClose}
    />
  );
}
