import { useState, type FormEvent } from "react";
import { saveDisplayName } from "@/app/app/profileActions";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthProvider";
import { cleanName, MAX_NAME } from "@/lib/names";

/** Replaces the "Change name" button while the name is edited. */
export function NameForm({
  name,
  onClose,
}: {
  name: string;
  onClose: () => void;
}) {
  const { refreshUser } = useAuth();
  const [draft, setDraft] = useState(name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!cleanName(draft)) return setError("Enter your name.");
    setBusy(true);
    setError("");
    try {
      if (!(await saveDisplayName(draft))) throw new Error("not saved");
      await refreshUser();
      onClose();
    } catch {
      setError("Couldn't save your name. Try again.");
      setBusy(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label="Change name"
      className="flex flex-col gap-3 rounded-md bg-hover p-3"
    >
      <Field
        label="Display name"
        autoComplete="name"
        maxLength={MAX_NAME}
        autoFocus
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        error={error}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
