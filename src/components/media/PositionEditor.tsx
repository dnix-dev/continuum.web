import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { duration } from "@/lib/titleInfo";
import type { Entry } from "@/types/media";

const MAX_MINUTES = 1000;

/** Replaces a film's row while its stopping time is being set. */
export function PositionEditor({
  entry,
  title,
  onSave,
  onClose,
}: {
  entry: Entry;
  title: string;
  /** `undefined` clears it. */
  onSave: (position?: number) => void;
  onClose: () => void;
}) {
  const at = entry.position ?? 0;
  const [hours, setHours] = useState(at ? String(Math.floor(at / 60)) : "");
  const [minutes, setMinutes] = useState(at ? String(at % 60) : "");
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const total = Number(hours) * 60 + Number(minutes);
    const limit = entry.runtime ?? MAX_MINUTES;
    if (!/^\d*$/.test(hours + minutes) || total > limit) {
      return setError(`Enter a time up to ${duration(limit)}.`);
    }
    onSave(total || undefined);
    onClose();
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      aria-label={`Where you stopped: ${title}`}
      className="my-1 flex flex-col gap-3 rounded-md bg-hover p-4"
    >
      <p className="font-medium break-words">
        Where you stopped in {title}
        {entry.runtime && (
          <span className="block text-caption font-normal text-secondary">
            It runs {duration(entry.runtime)}.
          </span>
        )}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:max-w-64">
        <Field
          label="Hours"
          inputMode="numeric"
          autoFocus
          value={hours}
          onChange={(event) => {
            setHours(event.target.value.trim());
            setError("");
          }}
        />
        <Field
          label="Minutes"
          inputMode="numeric"
          value={minutes}
          onChange={(event) => {
            setMinutes(event.target.value.trim());
            setError("");
          }}
        />
      </div>
      {error && (
        <p role="alert" className="text-caption text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {entry.position && (
          <Button
            variant="secondary"
            className="mr-auto"
            onClick={() => {
              onSave(undefined);
              onClose();
            }}
          >
            Clear
          </Button>
        )}
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
