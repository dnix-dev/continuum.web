import { useRef, useState, type FormEvent } from "react";
import { saveDisplayName } from "@/app/app/profileActions";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useAuth } from "@/context/AuthProvider";
import { cn } from "@/lib/cn";
import { cleanName, MAX_NAME } from "@/lib/names";

/**
 * The name, edited where it stands: the text itself becomes the field. Enter or
 * leaving the field saves; Escape cancels. A name that can't be saved stays in
 * the field with the reason under it.
 */
export function NameForm({
  name,
  onClose,
}: {
  name: string;
  onClose: () => void;
}) {
  const { refreshUser } = useAuth();
  const { show } = useToast();
  const [draft, setDraft] = useState(name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Escape sets this, so the blur that follows doesn't save.
  const cancelled = useRef(false);
  // Enter and the blur that follows it must not both save.
  const saving = useRef(false);

  const save = async () => {
    if (cancelled.current || saving.current) return;
    if (!cleanName(draft)) return setError("Enter your name.");
    if (draft.trim() === name) return onClose();
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      if (!(await saveDisplayName(draft))) throw new Error("not saved");
      await refreshUser();
      show({ variant: "success", title: "Name saved" });
      onClose();
    } catch {
      saving.current = false;
      setError("Couldn't save your name. Try again.");
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void save();
  };

  return (
    <form noValidate onSubmit={submit} className="flex min-w-0 flex-col">
      <input
        autoFocus
        aria-label="Display name"
        aria-invalid={Boolean(error)}
        autoComplete="name"
        maxLength={MAX_NAME}
        value={draft}
        disabled={busy}
        onChange={(event) => {
          setDraft(event.target.value);
          setError("");
        }}
        onBlur={() => void save()}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            cancelled.current = true;
            onClose();
          }
        }}
        className={cn(
          "w-full min-w-0 rounded-[10px] bg-surface px-2 py-0.5 text-[0.9375rem] font-bold shadow-[inset_0_0_0_1.5px_var(--accent)] outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] disabled:opacity-60 max-lg:text-base",
        )}
      />
      {error && (
        <p role="alert" className="mt-1 text-caption text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
