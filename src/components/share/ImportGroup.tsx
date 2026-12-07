"use client";

import { useState } from "react";
import { importShared } from "@/app/share/[token]/actions";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { viewToHash } from "@/lib/viewUrl";

/** Adds a shared group to the viewer's library, after they confirm. */
export function ImportGroup({
  token,
  name,
  count,
}: {
  token: string;
  name: string;
  count: number;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = async () => {
    setBusy(true);
    setError(null);
    const result = await importShared(token);
    if (result.ok) {
      // A full load of the app, so the new group is in its data.
      window.location.assign(
        `/app${viewToHash({ name: "group", id: result.groupId })}`,
      );
      return;
    }
    setBusy(false);
    setAsking(false);
    setError(
      result.reason === "gone"
        ? "This group is no longer shared."
        : result.reason === "own"
          ? "This is your own group, so it is already in your library."
          : result.reason === "empty"
            ? "There is nothing in this group to add."
            : "Couldn't add the group. Try again.",
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <div>
        <Button
          variant="primary"
          onClick={() => setAsking(true)}
          disabled={busy}
        >
          Add to my library
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
      {asking && (
        <ConfirmDialog
          title="Add this group to your library?"
          message={`${count} ${count === 1 ? "title" : "titles"} from ${name} will go into a new group in your library. Titles you already have keep their progress and notes, and join the group. Titles you don't have are added.`}
          confirmLabel={busy ? "Adding…" : "Add to library"}
          destructive={false}
          onConfirm={add}
          onCancel={() => setAsking(false)}
        />
      )}
    </div>
  );
}
